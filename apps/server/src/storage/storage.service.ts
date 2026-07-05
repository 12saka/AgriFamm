import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { StorageType } from '@prisma/client';

@Injectable()
export class StorageService {
  constructor(private prisma: PrismaService) {}

  async create(data: any) {
    return this.prisma.storage.create({
      data: {
        name: data.name,
        type: data.type || StorageType.WAREHOUSE,
        capacity: parseFloat(data.capacity),
        capacityUnit: data.capacityUnit,
        farmId: data.farmId,
      },
    });
  }

  async findAll(farmId: string) {
    return this.prisma.storage.findMany({
      where: { farmId },
      include: { inventory: true },
    });
  }

  async findOne(id: string) {
    const storage = await this.prisma.storage.findUnique({
      where: { id },
      include: { inventory: true },
    });
    if (!storage) {
      throw new NotFoundException('Storage location not found');
    }
    return storage;
  }

  async update(id: string, data: any) {
    await this.findOne(id);
    return this.prisma.storage.update({
      where: { id },
      data: {
        name: data.name,
        type: data.type,
        capacity: data.capacity ? parseFloat(data.capacity) : undefined,
        capacityUnit: data.capacityUnit,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.storage.delete({
      where: { id },
    });
  }
}
