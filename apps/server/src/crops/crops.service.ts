import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { CropStatus } from '@prisma/client';

@Injectable()
export class CropsService {
  constructor(private prisma: PrismaService) {}

  async create(data: any) {
    return this.prisma.crop.create({
      data: {
        name: data.name,
        variety: data.variety,
        fieldId: data.fieldId,
        status: data.status || CropStatus.PLANTED,
        plantedAt: data.plantedAt ? new Date(data.plantedAt) : new Date(),
        expectedYield: data.expectedYield ? parseFloat(data.expectedYield) : null,
      },
    });
  }

  calculateCropMetrics(crop: any) {
    if (!crop) return null;
    const plantedDate = new Date(crop.plantedAt);
    const diffTime = Math.abs(Date.now() - plantedDate.getTime());
    const daysAfterPlanting = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    const varietyDurationDays = 120; 
    const expectedHarvestDate = new Date(plantedDate.getTime() + varietyDurationDays * 24 * 60 * 60 * 1000);
    
    return {
      ...crop,
      daysAfterPlanting,
      expectedHarvestDate
    };
  }

  async findAll(fieldId: string) {
    const crops = await this.prisma.crop.findMany({
      where: { fieldId },
    });
    return crops.map(c => this.calculateCropMetrics(c));
  }

  async findOne(id: string) {
    const crop = await this.prisma.crop.findUnique({
      where: { id },
    });
    if (!crop) {
      throw new NotFoundException('Crop not found');
    }
    return this.calculateCropMetrics(crop);
  }

  async update(id: string, data: any) {
    await this.findOne(id);
    return this.prisma.crop.update({
      where: { id },
      data: {
        name: data.name,
        variety: data.variety,
        status: data.status,
        plantedAt: data.plantedAt ? new Date(data.plantedAt) : undefined,
        harvestedAt: data.harvestedAt ? new Date(data.harvestedAt) : undefined,
        expectedYield: data.expectedYield ? parseFloat(data.expectedYield) : undefined,
        actualYield: data.actualYield ? parseFloat(data.actualYield) : undefined,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.crop.delete({
      where: { id },
    });
  }
}
