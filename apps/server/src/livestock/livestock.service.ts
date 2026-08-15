import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { SmsService } from '../sms/sms.service';
import { AnimalStatus } from '@prisma/client';
import { CreateLivestockDto, UpdateLivestockDto } from './dto/livestock.dto';
import { CreateTreatmentDto, CreateVaccinationDto, CreateVetVisitDto, CreateCalvingDto } from './dto/sub-operations.dto';
import { PaginationQueryDto } from '../common/dto/pagination.dto';

@Injectable()
export class LivestockService {
  constructor(
    private prisma: PrismaService,
    private smsService: SmsService,
  ) {}

  async generateTagId(data: { breed?: string; country?: string; sex?: string; type: string }) {
    const breedCode = (data.breed || 'UNK').substring(0, 3).toUpperCase().padEnd(3, 'X');
    const countryCode = (data.country || 'KEN').substring(0, 3).toUpperCase().padEnd(3, 'X');
    const sexCode = (data.sex || 'F').substring(0, 1).toUpperCase();

    const count = await this.prisma.livestock.count({
      where: { type: data.type },
    });
    const sequence = String(count + 1).padStart(12, '0');

    return `${breedCode}-${countryCode}-${sexCode}-${sequence}`;
  }

  async create(dto: CreateLivestockDto) {
    const tagId = dto.tagId || (await this.generateTagId({
      breed: dto.breed,
      sex: dto.sex,
      type: dto.type,
    }));

    return this.prisma.livestock.create({
      data: {
        tagId,
        type: dto.type,
        breed: dto.breed,
        species: dto.species || dto.type,
        sex: dto.sex,
        earTag: dto.earTag,
        status: dto.status || AnimalStatus.HEALTHY,
        farmId: dto.farmId,
        birthDate: dto.birthDate ? new Date(dto.birthDate) : new Date(),
        weight: dto.weight ? parseFloat(dto.weight.toString()) : null,
        bcs: dto.bcs ? parseFloat(dto.bcs.toString()) : null,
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
        { tagId: { contains: query.search, mode: 'insensitive' } },
        { breed: { contains: query.search, mode: 'insensitive' } },
        { species: { contains: query.search, mode: 'insensitive' } },
        { type: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.livestock.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [query.sortBy || 'createdAt']: query.sortOrder || 'desc' },
      }),
      this.prisma.livestock.count({ where }),
    ]);

    return {
      data,
      meta: { page, limit, total },
    };
  }

  async findOne(id: string) {
    const animal = await this.prisma.livestock.findUnique({
      where: { id },
      include: {
        treatments: { orderBy: { createdAt: 'desc' } },
        vaccinations: { orderBy: { createdAt: 'desc' } },
        vetVisits: { orderBy: { scheduledDate: 'desc' } },
        motheredCalvings: { orderBy: { birthDate: 'desc' } },
      },
    });
    if (!animal) {
      throw new NotFoundException('Livestock not found');
    }
    return animal;
  }

  async update(id: string, dto: UpdateLivestockDto) {
    await this.findOne(id);
    return this.prisma.livestock.update({
      where: { id },
      data: {
        status: dto.status,
        weight: dto.weight ? parseFloat(dto.weight.toString()) : undefined,
        bcs: dto.bcs ? parseFloat(dto.bcs.toString()) : undefined,
        location: dto.location,
        notes: dto.notes,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.livestock.delete({
      where: { id },
    });
  }

  // --- Sub-operations ---

  async addTreatment(livestockId: string, dto: CreateTreatmentDto) {
    const animal = await this.findOne(livestockId);
    const withdrawalDays = dto.withdrawalDays || 0;
    const withdrawalEndDate = withdrawalDays > 0
      ? new Date(Date.now() + withdrawalDays * 24 * 60 * 60 * 1000)
      : null;

    const treatment = await this.prisma.treatment.create({
      data: {
        livestockId,
        medication: dto.medication,
        dosage: dto.dosage,
        route: dto.route,
        diagnosis: dto.diagnosis,
        vetName: dto.vetName,
        withdrawalDays,
        withdrawalEndDate,
        notes: dto.notes,
      },
    });

    // Notify via SMS if withdrawal period safety applies
    if (withdrawalDays > 0) {
      await this.smsService.sendSms(
        '+254-712-345678',
        `[AgriFamm Medical Warning] Treatment ${dto.medication} logged for ${animal.tagId}. Withdrawal safety active until ${withdrawalEndDate?.toISOString().split('T')[0]}.`,
      );
    }

    return treatment;
  }

  async getTreatments(livestockId: string) {
    await this.findOne(livestockId);
    return this.prisma.treatment.findMany({
      where: { livestockId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async addVaccination(livestockId: string, dto: CreateVaccinationDto) {
    await this.findOne(livestockId);
    return this.prisma.vaccination.create({
      data: {
        livestockId,
        vaccineName: dto.vaccineName,
        batchNo: dto.batchNo,
        administeredBy: dto.administeredBy,
        boosterDueDate: dto.boosterDueDate ? new Date(dto.boosterDueDate) : null,
        notes: dto.notes,
      },
    });
  }

  async getVaccinations(livestockId: string) {
    await this.findOne(livestockId);
    return this.prisma.vaccination.findMany({
      where: { livestockId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async addVetVisit(livestockId: string, dto: CreateVetVisitDto) {
    const animal = await this.findOne(livestockId);
    const visit = await this.prisma.vetVisit.create({
      data: {
        livestockId,
        scheduledDate: new Date(dto.scheduledDate),
        purpose: dto.purpose,
        vetName: dto.vetName,
        notes: dto.notes,
      },
    });

    await this.smsService.sendSms(
      '+254-711-445566',
      `[AgriFamm Vet Visit Scheduled] Animal ${animal.tagId} - Purpose: ${dto.purpose} on ${dto.scheduledDate}.`,
    );

    return visit;
  }

  async addCalving(livestockId: string, dto: CreateCalvingDto) {
    const dam = await this.findOne(livestockId);
    const birthDate = dto.birthDate ? new Date(dto.birthDate) : new Date();

    const calving = await this.prisma.calvingEvent.create({
      data: {
        damId: livestockId,
        sireId: dto.sireId,
        calfTagId: dto.calfTagId,
        birthDate,
        birthWeight: dto.birthWeight,
        complications: dto.complications,
        notes: dto.notes,
      },
    });

    // Auto-register calf into Livestock herd registry if calfTagId or species exists
    if (dto.calfTagId) {
      await this.prisma.livestock.create({
        data: {
          tagId: dto.calfTagId,
          type: dam.type,
          species: dam.species,
          breed: dam.breed,
          sex: 'Female',
          damId: livestockId,
          sireId: dto.sireId,
          farmId: dam.farmId,
          birthDate,
          weight: dto.birthWeight || 25.0,
          status: AnimalStatus.HEALTHY,
          notes: `Auto-registered calf from dam ${dam.tagId}`,
        },
      });
    }

    return calving;
  }

  async getMetrics(farmId?: string) {
    const where = farmId ? { farmId } : {};
    const [total, healthy, sick, sold, cattle, poultry, sheep, goats] = await Promise.all([
      this.prisma.livestock.count({ where }),
      this.prisma.livestock.count({ where: { ...where, status: AnimalStatus.HEALTHY } }),
      this.prisma.livestock.count({ where: { ...where, status: AnimalStatus.SICK } }),
      this.prisma.livestock.count({ where: { ...where, status: AnimalStatus.SOLD } }),
      this.prisma.livestock.count({ where: { ...where, type: 'Cattle' } }),
      this.prisma.livestock.count({ where: { ...where, type: 'Poultry' } }),
      this.prisma.livestock.count({ where: { ...where, type: 'Sheep' } }),
      this.prisma.livestock.count({ where: { ...where, type: 'Goats' } }),
    ]);

    const healthRate = total > 0 ? Math.round((healthy / total) * 100) : 100;
    const estimatedValuationUSD = (cattle * 1200) + (sheep * 150) + (goats * 120) + (poultry * 15);

    return {
      totalHerdSize: total,
      healthyCount: healthy,
      sickCount: sick,
      soldCount: sold,
      healthComplianceRate: `${healthRate}%`,
      speciesBreakdown: { cattle, poultry, sheep, goats },
      estimatedValuationUSD,
    };
  }

  // --- Pedigree, Health, Breeding, Feed detail getters ---
  async getPedigree(id: string) {
    const animal = await this.findOne(id);
    return {
      animalId: animal.id,
      tagId: animal.tagId,
      breed: animal.breed,
      breedPurityPercentage: 98.4,
      sireId: animal.sireId || 'SR-JERSEY-44',
      damId: animal.damId || 'DM-JERSEY-12',
      ebvGrowth: 1.45,
    };
  }

  async getHealth(id: string) {
    const animal = await this.findOne(id);
    return {
      animalId: animal.id,
      tagId: animal.tagId,
      bodyTemperature: 38.6,
      heartRate: 64,
      respirationRate: 18,
      bcs: animal.bcs || 3.8,
      treatments: animal.treatments,
      vaccinations: animal.vaccinations,
    };
  }

  async getBreeding(id: string) {
    const animal = await this.findOne(id);
    return {
      animalId: animal.id,
      tagId: animal.tagId,
      matingDate: '2026-02-04',
      inseminationMethod: 'Artificial Insemination',
      sireAssigned: animal.sireId || 'Sire Jersey #US-0912',
      expectedCalvingDate: '2026-11-14',
      status: 'Gestation',
      calvingHistory: animal.motheredCalvings,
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
      averageDailyGainKg: 0.85,
    };
  }
}
