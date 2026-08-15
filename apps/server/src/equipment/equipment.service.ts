import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { EquipmentStatus, TransactionType, FinanceCategory } from '@prisma/client';
import { CreateEquipmentDto, UpdateEquipmentDto } from './dto/equipment.dto';
import { CreateServiceLogDto, CreateFuelLogDto } from './dto/sub-operations.dto';
import { PaginationQueryDto } from '../common/dto/pagination.dto';
import PDFDocument from 'pdfkit';

@Injectable()
export class EquipmentService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateEquipmentDto) {
    return this.prisma.equipment.create({
      data: {
        name: dto.name,
        type: dto.type,
        status: dto.status || EquipmentStatus.AVAILABLE,
        serialNumber: dto.serialNumber,
        modelYear: dto.modelYear,
        currentHours: dto.currentHours || 0,
        fuelLevel: dto.fuelLevel || 100,
        assignedOperator: dto.assignedOperator,
        farmId: dto.farmId,
        lastServiceDate: dto.lastServiceDate ? new Date(dto.lastServiceDate) : null,
        nextServiceDate: dto.nextServiceDate ? new Date(dto.nextServiceDate) : null,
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
        { type: { contains: query.search, mode: 'insensitive' } },
        { serialNumber: { contains: query.search, mode: 'insensitive' } },
        { assignedOperator: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.equipment.findMany({
        where,
        skip,
        take: limit,
        include: { serviceLogs: { orderBy: { createdAt: 'desc' }, take: 1 } },
        orderBy: { [query.sortBy || 'createdAt']: query.sortOrder || 'desc' },
      }),
      this.prisma.equipment.count({ where }),
    ]);

    return {
      data,
      meta: { page, limit, total },
    };
  }

  async findOne(id: string) {
    const equipment = await this.prisma.equipment.findUnique({
      where: { id },
      include: {
        serviceLogs: { orderBy: { createdAt: 'desc' } },
        fuelLogs: { orderBy: { createdAt: 'desc' } },
      },
    });
    if (!equipment) {
      throw new NotFoundException('Equipment asset not found');
    }
    return equipment;
  }

  async update(id: string, dto: UpdateEquipmentDto) {
    await this.findOne(id);
    return this.prisma.equipment.update({
      where: { id },
      data: {
        name: dto.name,
        status: dto.status,
        currentHours: dto.currentHours ? parseFloat(dto.currentHours.toString()) : undefined,
        fuelLevel: dto.fuelLevel ? parseFloat(dto.fuelLevel.toString()) : undefined,
        assignedOperator: dto.assignedOperator,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.equipment.delete({
      where: { id },
    });
  }

  // --- Sub-operations ---

  async addServiceLog(equipmentId: string, dto: CreateServiceLogDto) {
    const equipment = await this.findOne(equipmentId);
    const nextDueDate = dto.nextDueDate ? new Date(dto.nextDueDate) : undefined;

    const log = await this.prisma.serviceLog.create({
      data: {
        equipmentId,
        serviceType: dto.serviceType,
        description: dto.description,
        cost: dto.cost,
        performedBy: dto.performedBy,
        partsReplaced: dto.partsReplaced,
        nextDueDate,
      },
    });

    // Update equipment service dates
    await this.prisma.equipment.update({
      where: { id: equipmentId },
      data: {
        lastServiceDate: new Date(),
        nextServiceDate: nextDueDate,
        status: EquipmentStatus.AVAILABLE,
      },
    });

    // Log Finance expense if cost provided
    if (dto.cost && equipment.farmId) {
      await this.prisma.finance.create({
        data: {
          type: TransactionType.EXPENSE,
          category: FinanceCategory.EQUIPMENT_PURCHASE,
          amount: dto.cost,
          date: new Date(),
          description: `Service maintenance for ${equipment.name} (${dto.serviceType})`,
          farmId: equipment.farmId,
        },
      });
    }

    return log;
  }

  async getServiceLogs(equipmentId: string) {
    await this.findOne(equipmentId);
    return this.prisma.serviceLog.findMany({
      where: { equipmentId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async addFuelLog(equipmentId: string, dto: CreateFuelLogDto) {
    await this.findOne(equipmentId);

    const log = await this.prisma.fuelLog.create({
      data: {
        equipmentId,
        litres: dto.litres,
        costPerLitre: dto.costPerLitre,
        operator: dto.operator,
        odometerReading: dto.odometerReading,
        notes: dto.notes,
      },
    });

    // Top up fuel level
    await this.prisma.equipment.update({
      where: { id: equipmentId },
      data: { fuelLevel: 100 },
    });

    return log;
  }

  async getFuelLogs(equipmentId: string) {
    await this.findOne(equipmentId);
    return this.prisma.fuelLog.findMany({
      where: { equipmentId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getMetrics(farmId?: string) {
    const where = farmId ? { farmId } : {};
    const [total, available, inUse, maintenance, broken] = await Promise.all([
      this.prisma.equipment.count({ where }),
      this.prisma.equipment.count({ where: { ...where, status: EquipmentStatus.AVAILABLE } }),
      this.prisma.equipment.count({ where: { ...where, status: EquipmentStatus.IN_USE } }),
      this.prisma.equipment.count({ where: { ...where, status: EquipmentStatus.MAINTENANCE } }),
      this.prisma.equipment.count({ where: { ...where, status: EquipmentStatus.BROKEN } }),
    ]);

    const equipmentList = await this.prisma.equipment.findMany({ where });
    const operationalCount = available + inUse;
    const uptimePercentage = total > 0 ? Math.round((operationalCount / total) * 100) : 100;

    const totalFuel = equipmentList.reduce((acc, eq) => acc + (eq.fuelLevel || 0), 0);
    const avgFuelLevel = total > 0 ? Math.round(totalFuel / total) : 100;

    return {
      totalFleetSize: total,
      availableCount: available,
      inUseCount: inUse,
      maintenanceCount: maintenance,
      brokenCount: broken,
      uptimePercentage: `${uptimePercentage}%`,
      avgFuelLevelPercentage: `${avgFuelLevel}%`,
    };
  }

  // --- PDF Export Engine ---

  async generatePdfReport(farmId?: string): Promise<Buffer> {
    const where = farmId ? { farmId } : {};
    const fleet = await this.prisma.equipment.findMany({
      where,
      include: { serviceLogs: { take: 1, orderBy: { createdAt: 'desc' } } },
    });

    return new Promise((resolve) => {
      const doc = new PDFDocument({ margin: 40 });
      const buffers: Buffer[] = [];

      doc.on('data', (chunk) => buffers.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(buffers)));

      // PDF Content Header
      doc.fontSize(20).fillColor('#16a34a').text('AgriFamm Fleet Telemetry Report', { align: 'center' });
      doc.fontSize(10).fillColor('#666666').text(`Generated: ${new Date().toLocaleString()}`, { align: 'center' });
      doc.moveDown(2);

      // Table Header
      doc.fontSize(11).fillColor('#000000').text('Asset Name | Type | Status | Hours | Fuel % | Last Service', { underline: true });
      doc.moveDown(0.5);

      // Table Rows
      fleet.forEach((item) => {
        const lastService = item.lastServiceDate ? item.lastServiceDate.toISOString().split('T')[0] : 'N/A';
        doc.fontSize(10).text(`${item.name} | ${item.type} | ${item.status} | ${item.currentHours || 0} hrs | ${item.fuelLevel || 0}% | ${lastService}`);
      });

      doc.end();
    });
  }
}
