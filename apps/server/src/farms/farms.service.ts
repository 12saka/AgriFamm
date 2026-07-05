import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';

@Injectable()
export class FarmsService {
  constructor(private prisma: PrismaService) {}

  async create(ownerId: string, data: any) {
    return this.prisma.farm.create({
      data: {
        name: data.name,
        location: data.location,
        size: parseFloat(data.size),
        description: data.description,
        ownerId,
      },
    });
  }

  async findAll(ownerId: string) {
    return this.prisma.farm.findMany({
      where: { ownerId },
      include: {
        fields: true,
        _count: {
          select: {
            fields: true,
            livestock: true,
            equipment: true,
            workforce: true,
          },
        },
      },
    });
  }

  async findOne(id: string, ownerId: string) {
    const farm = await this.prisma.farm.findFirst({
      where: { id, ownerId },
      include: {
        fields: {
          include: { crops: true },
        },
        livestock: true,
        storage: true,
        inventory: true,
        finance: true,
        equipment: true,
        workforce: true,
      },
    });
    if (!farm) {
      throw new NotFoundException('Farm not found');
    }
    return farm;
  }

  async update(id: string, ownerId: string, data: any) {
    await this.findOne(id, ownerId);
    return this.prisma.farm.update({
      where: { id },
      data: {
        name: data.name,
        location: data.location,
        size: data.size ? parseFloat(data.size) : undefined,
        description: data.description,
      },
    });
  }

  async remove(id: string, ownerId: string) {
    await this.findOne(id, ownerId);
    return this.prisma.farm.delete({
      where: { id },
    });
  }
}
