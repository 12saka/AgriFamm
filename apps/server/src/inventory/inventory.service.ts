import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { InventoryCategory } from '@prisma/client';

@Injectable()
export class InventoryService {
  constructor(private prisma: PrismaService) {}

  async create(data: any) {
    return this.prisma.inventory.create({
      data: {
        name: data.name,
        category: data.category || InventoryCategory.OTHER,
        quantity: parseFloat(data.quantity),
        unit: data.unit,
        storageId: data.storageId || null,
        farmId: data.farmId,
      },
    });
  }

  async findAll(farmId: string) {
    return this.prisma.inventory.findMany({
      where: { farmId },
      include: { storage: true },
    });
  }

  async findOne(id: string) {
    const item = await this.prisma.inventory.findUnique({
      where: { id },
      include: { storage: true },
    });
    if (!item) {
      throw new NotFoundException('Inventory item not found');
    }
    return item;
  }

  async update(id: string, data: any) {
    await this.findOne(id);
    return this.prisma.inventory.update({
      where: { id },
      data: {
        name: data.name,
        category: data.category,
        quantity: data.quantity ? parseFloat(data.quantity) : undefined,
        unit: data.unit,
        storageId: data.storageId !== undefined ? data.storageId : undefined,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.inventory.delete({
      where: { id },
    });
  }
}
