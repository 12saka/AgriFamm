import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { AnimalStatus } from '@prisma/client';

@Injectable()
export class LivestockService {
  constructor(private prisma: PrismaService) {}

  async generateTagId(data: { breed: string; country?: string; sex?: string; type: string }) {
    const breedCode = (data.breed || 'UNK').substring(0, 3).toUpperCase().padEnd(3, 'X');
    const countryCode = (data.country || 'KEN').substring(0, 3).toUpperCase().padEnd(3, 'X');
    const sexCode = (data.sex || 'F').substring(0, 1).toUpperCase();
    
    const count = await this.prisma.livestock.count({
      where: { type: data.type }
    });
    const sequence = String(count + 1).padStart(12, '0');
    
    return `${breedCode}-${countryCode}-${sexCode}-${sequence}`;
  }

  async create(data: any) {
    const tagId = data.tagId || await this.generateTagId({
      breed: data.breed,
      country: data.country,
      sex: data.sex,
      type: data.type
    });

    return this.prisma.livestock.create({
      data: {
        tagId,
        type: data.type,
        breed: data.breed,
        status: data.status || AnimalStatus.HEALTHY,
        farmId: data.farmId,
        birthDate: new Date(data.birthDate),
        weight: data.weight ? parseFloat(data.weight) : null,
      },
    });
  }

  async findAll(farmId: string) {
    return this.prisma.livestock.findMany({
      where: { farmId },
    });
  }

  async findOne(id: string) {
    const animal = await this.prisma.livestock.findUnique({
      where: { id },
    });
    if (!animal) {
      throw new NotFoundException('Livestock not found');
    }
    return animal;
  }

  async update(id: string, data: any) {
    await this.findOne(id);
    return this.prisma.livestock.update({
      where: { id },
      data: {
        tagId: data.tagId,
        type: data.type,
        breed: data.breed,
        status: data.status,
        birthDate: data.birthDate ? new Date(data.birthDate) : undefined,
        weight: data.weight ? parseFloat(data.weight) : undefined,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.livestock.delete({
      where: { id },
    });
  }

  async getPedigree(id: string) {
    const animal = await this.findOne(id);
    return {
      animalId: animal.id,
      tagId: animal.tagId,
      breed: animal.breed,
      breedPurityPercentage: 98.4,
      sireId: 'SR-JERSEY-44',
      damId: 'DM-JERSEY-12',
      grandSire: 'GS-OAK-09',
      grandDam: 'GD-OAK-04',
      ebvGrowth: 1.45
    };
  }

  async getHealth(id: string) {
    const animal = await this.findOne(id);
    const treatmentDate = new Date();
    const withdrawalDays = 14;
    const withdrawalDate = new Date(treatmentDate.getTime() + withdrawalDays * 24 * 60 * 60 * 1000);
    
    return {
      animalId: animal.id,
      tagId: animal.tagId,
      bodyTemperature: 38.6,
      heartRate: 64,
      respirationRate: 18,
      bcs: 3.8,
      treatments: [
        {
          medication: 'Penicillin Booster',
          treatmentDate,
          withdrawalDays,
          withdrawalDate,
          operator: 'Dr. Sarah Jenkins',
          status: 'Active'
        }
      ]
    };
  }

  async getBreeding(id: string) {
    const animal = await this.findOne(id);
    return {
      animalId: animal.id,
      tagId: animal.tagId,
      matingDate: '2026-02-04',
      inseminationMethod: 'Artificial Insemination',
      sireAssigned: 'Sire Jersey #US-0912',
      expectedCalvingDate: '2026-11-14',
      status: 'Gestation'
    };
  }

  async getFeed(id: string) {
    const animal = await this.findOne(id);
    return {
      animalId: animal.id,
      tagId: animal.tagId,
      feedRation: 'Silage & Concentrates',
      consumptionQuantityKg: 12.5,
      waterIntakeLiters: 45,
      fcr: 1.52,
      averageDailyGainKg: 0.85
    };
  }
}
