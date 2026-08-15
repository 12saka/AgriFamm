import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { SmsService } from '../sms/sms.service';
import { PayHeroService } from '../payments/payhero/payhero.service';
import { WorkforceStatus } from '@prisma/client';
import { CreateWorkforceDto, UpdateWorkforceDto } from './dto/workforce.dto';
import { PaginationQueryDto } from '../common/dto/pagination.dto';
import PDFDocument from 'pdfkit';

@Injectable()
export class WorkforceService {
  constructor(
    private prisma: PrismaService,
    private smsService: SmsService,
    private payHeroService: PayHeroService,
  ) {}

  async create(dto: CreateWorkforceDto) {
    return this.prisma.workforce.create({
      data: {
        name: dto.name,
        role: dto.role,
        status: dto.status || WorkforceStatus.ACTIVE,
        phone: dto.phone,
        email: dto.email,
        department: dto.department,
        contractType: dto.contractType,
        hourlyRate: dto.hourlyRate ? parseFloat(dto.hourlyRate.toString()) : null,
        farmId: dto.farmId,
      },
    });
  }

  async findAll(query: PaginationQueryDto) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 20;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (query.farmId) where.farmId = query.farmId;
    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { department: { contains: query.search, mode: 'insensitive' } },
        { phone: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.workforce.findMany({
        where,
        skip,
        take: limit,
        include: { user: true, assignedTasks: { take: 5 } },
        orderBy: { [query.sortBy || 'createdAt']: query.sortOrder || 'desc' },
      }),
      this.prisma.workforce.count({ where }),
    ]);

    return {
      data,
      meta: { page, limit, total },
    };
  }

  async findOne(id: string) {
    const worker = await this.prisma.workforce.findUnique({
      where: { id },
      include: {
        user: true,
        assignedTasks: { orderBy: { createdAt: 'desc' } },
      },
    });
    if (!worker) {
      throw new NotFoundException('Workforce member not found');
    }
    return worker;
  }

  async update(id: string, dto: UpdateWorkforceDto) {
    await this.findOne(id);
    return this.prisma.workforce.update({
      where: { id },
      data: {
        name: dto.name,
        role: dto.role,
        status: dto.status,
        phone: dto.phone,
        email: dto.email,
        department: dto.department,
        hourlyRate: dto.hourlyRate ? parseFloat(dto.hourlyRate.toString()) : undefined,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.workforce.delete({
      where: { id },
    });
  }

  // --- HR & Payroll Sub-operations ---

  async dispatchTask(workerId: string, taskTitle: string, dueDate: string) {
    const worker = await this.findOne(workerId);

    const task = await this.prisma.task.create({
      data: {
        title: taskTitle,
        assignedToId: workerId,
        dueDate: new Date(dueDate),
        farmId: worker.farmId,
      },
    });

    if (worker.phone) {
      await this.smsService.sendTaskDispatch(worker.phone, taskTitle, dueDate);
    }

    return { message: `Task dispatched to ${worker.name}`, task };
  }

  async payWorker(workerId: string, amount: number) {
    const worker = await this.findOne(workerId);
    if (!worker.phone) {
      throw new NotFoundException('Worker does not have a registered mobile phone number for M-Pesa payout');
    }

    const payout = await this.payHeroService.initiatePayout({
      phoneNumber: worker.phone,
      amount,
      recipientName: worker.name,
      description: `Salary payout for ${worker.name}`,
    });

    return payout;
  }

  async getPayroll(farmId?: string) {
    const where = farmId ? { farmId } : {};
    const workers = await this.prisma.workforce.findMany({ where });

    const totalHeadcount = workers.length;
    const activeOnField = workers.filter((w) => w.status === WorkforceStatus.ACTIVE).length;
    const avgHourlyRate = totalHeadcount > 0
      ? Math.round(workers.reduce((acc, w) => acc + (w.hourlyRate || 350), 0) / totalHeadcount)
      : 0;

    const estimatedWeeklyPayrollKES = workers.reduce((acc, w) => {
      const rate = w.hourlyRate || 350;
      return acc + (rate * 40); // 40 hrs / week
    }, 0);

    return {
      totalHeadcount,
      activeOnField,
      avgHourlyRateKES: avgHourlyRate,
      estimatedWeeklyPayrollKES,
    };
  }

  async generatePayrollPdf(farmId?: string): Promise<Buffer> {
    const where = farmId ? { farmId } : {};
    const workers = await this.prisma.workforce.findMany({ where });

    return new Promise((resolve) => {
      const doc = new PDFDocument({ margin: 40 });
      const buffers: Buffer[] = [];

      doc.on('data', (chunk) => buffers.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(buffers)));

      doc.fontSize(20).fillColor('#16a34a').text('AgriFamm Workforce Payroll Summary', { align: 'center' });
      doc.fontSize(10).fillColor('#666666').text(`Generated: ${new Date().toLocaleString()}`, { align: 'center' });
      doc.moveDown(2);

      doc.fontSize(11).fillColor('#000000').text('Worker Name | Role | Department | Phone | Est. Weekly Pay (KES)', { underline: true });
      doc.moveDown(0.5);

      workers.forEach((w) => {
        const rate = w.hourlyRate || 350;
        const weeklyPay = rate * 40;
        doc.fontSize(10).text(`${w.name} | ${w.role} | ${w.department || 'Operations'} | ${w.phone || 'N/A'} | KSh ${weeklyPay.toLocaleString()}`);
      });

      doc.end();
    });
  }
}
