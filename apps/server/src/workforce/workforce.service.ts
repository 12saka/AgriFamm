import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { WorkforceRole, WorkforceStatus } from '@prisma/client';

@Injectable()
export class WorkforceService {
  constructor(private prisma: PrismaService) {}

  async create(data: any) {
    return this.prisma.workforce.create({
      data: {
        name: data.name,
        role: data.role || WorkforceRole.FARM_HAND,
        status: data.status || WorkforceStatus.ACTIVE,
        phone: data.phone,
        farmId: data.farmId,
        userId: data.userId || null,
      },
    });
  }

  async findAll(farmId: string) {
    return this.prisma.workforce.findMany({
      where: { farmId },
      include: { user: true },
    });
  }

  async findOne(id: string) {
    const worker = await this.prisma.workforce.findUnique({
      where: { id },
      include: { user: true },
    });
    if (!worker) {
      throw new NotFoundException('Workforce member not found');
    }
    return worker;
  }

  async update(id: string, data: any) {
    await this.findOne(id);
    return this.prisma.workforce.update({
      where: { id },
      data: {
        name: data.name,
        role: data.role,
        status: data.status,
        phone: data.phone,
        userId: data.userId !== undefined ? data.userId : undefined,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.workforce.delete({
      where: { id },
    });
  }
}
