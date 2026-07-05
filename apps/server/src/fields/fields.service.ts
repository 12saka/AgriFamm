import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { FieldStatus } from '@prisma/client';

@Injectable()
export class FieldsService {
  constructor(private prisma: PrismaService) {}

  async create(data: any) {
    return this.prisma.field.create({
      data: {
        name: data.name,
        size: parseFloat(data.size),
        cropType: data.cropType,
        status: data.status || FieldStatus.ACTIVE,
        farmId: data.farmId,
      },
    });
  }

  async findAll(farmId: string) {
    return this.prisma.field.findMany({
      where: { farmId },
      include: { crops: true },
    });
  }

  async findOne(id: string) {
    const field = await this.prisma.field.findUnique({
      where: { id },
      include: { crops: true },
    });
    if (!field) {
      throw new NotFoundException('Field not found');
    }
    return field;
  }

  async update(id: string, data: any) {
    await this.findOne(id);
    return this.prisma.field.update({
      where: { id },
      data: {
        name: data.name,
        size: data.size ? parseFloat(data.size) : undefined,
        cropType: data.cropType,
        status: data.status,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.field.delete({
      where: { id },
    });
  }
}
