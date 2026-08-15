import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { MovementType } from '@prisma/client';
import { CreateStorageDto, UpdateStorageDto } from './dto/storage.dto';
import { CreateStorageMovementDto } from './dto/sub-operations.dto';
import { PaginationQueryDto } from '../common/dto/pagination.dto';

@Injectable()
export class StorageService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateStorageDto) {
    return this.prisma.storage.create({
      data: {
        name: dto.name,
        type: dto.type,
        capacity: parseFloat(dto.capacity.toString()),
        capacityUnit: dto.capacityUnit,
        currentQty: dto.currentQty ? parseFloat(dto.currentQty.toString()) : 0,
        moisture: dto.moisture ? parseFloat(dto.moisture.toString()) : null,
        grade: dto.grade,
        farmId: dto.farmId,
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
        { grade: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.storage.findMany({
        where,
        skip,
        take: limit,
        include: { inventory: true },
        orderBy: { [query.sortBy || 'createdAt']: query.sortOrder || 'desc' },
      }),
      this.prisma.storage.count({ where }),
    ]);

    return {
      data,
      meta: { page, limit, total },
    };
  }

  async findOne(id: string) {
    const unit = await this.prisma.storage.findUnique({
      where: { id },
      include: {
        inventory: true,
        movements: { orderBy: { createdAt: 'desc' } },
        telemetryAlerts: { orderBy: { createdAt: 'desc' } },
      },
    });
    if (!unit) {
      throw new NotFoundException('Storage location not found');
    }
    return unit;
  }

  async update(id: string, dto: UpdateStorageDto) {
    await this.findOne(id);
    return this.prisma.storage.update({
      where: { id },
      data: {
        name: dto.name,
        capacity: dto.capacity ? parseFloat(dto.capacity.toString()) : undefined,
        currentQty: dto.currentQty ? parseFloat(dto.currentQty.toString()) : undefined,
        moisture: dto.moisture ? parseFloat(dto.moisture.toString()) : undefined,
        grade: dto.grade,
        storageStatus: dto.storageStatus,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.storage.delete({
      where: { id },
    });
  }

  // --- Sub-operations ---

  async addMovement(storageId: string, dto: CreateStorageMovementDto) {
    const unit = await this.findOne(storageId);

    const movement = await this.prisma.storageMovement.create({
      data: {
        storageId,
        movementType: dto.movementType,
        commodity: dto.commodity,
        quantity: dto.quantity,
        vehicle: dto.vehicle,
        operator: dto.operator,
      },
    });

    const newQty = dto.movementType === MovementType.LOADING
      ? unit.currentQty + dto.quantity
      : Math.max(0, unit.currentQty - dto.quantity);

    await this.prisma.storage.update({
      where: { id: storageId },
      data: { currentQty: newQty },
    });

    return movement;
  }

  async getMovements(storageId?: string) {
    const where = storageId ? { storageId } : {};
    return this.prisma.storageMovement.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  async getTelemetryAlerts(storageId?: string) {
    const where = storageId ? { storageId } : {};
    return this.prisma.telemetryAlert.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  async getMetrics(farmId?: string) {
    const where = farmId ? { farmId } : {};
    const units = await this.prisma.storage.findMany({ where });

    const totalUnits = units.length;
    const totalCapacity = units.reduce((acc, u) => acc + u.capacity, 0);
    const totalCurrentQty = units.reduce((acc, u) => acc + u.currentQty, 0);
    const utilizationPercentage = totalCapacity > 0 ? Math.round((totalCurrentQty / totalCapacity) * 100) : 0;

    let avgMoisture = 12.4;
    const unitsWithMoisture = units.filter((u) => u.moisture !== null);
    if (unitsWithMoisture.length > 0) {
      avgMoisture = Math.round(
        (unitsWithMoisture.reduce((acc, u) => acc + (u.moisture || 0), 0) / unitsWithMoisture.length) * 10,
      ) / 10;
    }

    return {
      totalUnits,
      totalCapacity,
      totalCurrentQty,
      utilizationPercentage: `${utilizationPercentage}%`,
      avgMoisturePercentage: `${avgMoisture}%`,
      avgTempCelsius: 14.2,
      spoilageRisk: 'LOW',
    };
  }
}
