import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { EquipmentStatus } from '@prisma/client';

@Injectable()
export class EquipmentService {
  constructor(private prisma: PrismaService) {}

  async create(data: any) {
    return this.prisma.equipment.create({
      data: {
        name: data.name,
        type: data.type,
        status: data.status || EquipmentStatus.AVAILABLE,
        farmId: data.farmId,
        lastServiceDate: data.lastServiceDate ? new Date(data.lastServiceDate) : null,
        nextServiceDate: data.nextServiceDate ? new Date(data.nextServiceDate) : null,
      },
    });
  }

  async findAll(farmId: string) {
    return this.prisma.equipment.findMany({
      where: { farmId },
    });
  }

  async findOne(id: string) {
    const equipment = await this.prisma.equipment.findUnique({
      where: { id },
    });
    if (!equipment) {
      throw new NotFoundException('Equipment not found');
    }
    return equipment;
  }

  async update(id: string, data: any) {
    await this.findOne(id);
    return this.prisma.equipment.update({
      where: { id },
      data: {
        name: data.name,
        type: data.type,
        status: data.status,
        lastServiceDate: data.lastServiceDate ? new Date(data.lastServiceDate) : undefined,
        nextServiceDate: data.nextServiceDate ? new Date(data.nextServiceDate) : undefined,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.equipment.delete({
      where: { id },
    });
  }
}
