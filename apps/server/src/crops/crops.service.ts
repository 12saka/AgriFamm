import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { CropStatus, StockMovementType, TransactionType, FinanceCategory, MovementType } from '@prisma/client';
import { CreateCropDto, UpdateCropDto } from './dto/crop.dto';
import { CreateCropInputDto, CreateScoutingLogDto, CreateHarvestLogDto } from './dto/sub-operations.dto';
import { PaginationQueryDto } from '../common/dto/pagination.dto';

@Injectable()
export class CropsService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateCropDto) {
    const field = await this.prisma.field.findUnique({ where: { id: dto.fieldId } });
    if (!field) {
      throw new NotFoundException('Field not found');
    }

    return this.prisma.crop.create({
      data: {
        name: dto.name,
        variety: dto.variety,
        fieldId: dto.fieldId,
        status: dto.status || CropStatus.PLANTED,
        season: dto.season,
        acreage: dto.acreage || field.size,
        agronomist: dto.agronomist,
        plantedAt: dto.plantedAt ? new Date(dto.plantedAt) : new Date(),
        expectedYield: dto.expectedYield ? parseFloat(dto.expectedYield.toString()) : null,
      },
    });
  }

  async findAll(query: PaginationQueryDto) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 20;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (query.farmId) {
      where.field = { farmId: query.farmId };
    }
    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { variety: { contains: query.search, mode: 'insensitive' } },
        { season: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.crop.findMany({
        where,
        skip,
        take: limit,
        include: { field: true },
        orderBy: { [query.sortBy || 'createdAt']: query.sortOrder || 'desc' },
      }),
      this.prisma.crop.count({ where }),
    ]);

    // Enhance response with computed fields (daysAfterPlanting & estimatedHarvestDate)
    const enhancedData = data.map((crop) => {
      const daysAfterPlanting = Math.floor(
        (new Date().getTime() - new Date(crop.plantedAt).getTime()) / (1000 * 3600 * 24),
      );
      const expectedHarvestDate = new Date(
        new Date(crop.plantedAt).getTime() + 120 * 24 * 3600 * 1000,
      );

      return {
        ...crop,
        daysAfterPlanting,
        expectedHarvestDate: crop.harvestedAt || expectedHarvestDate,
      };
    });

    return {
      data: enhancedData,
      meta: { page, limit, total },
    };
  }

  async findOne(id: string) {
    const crop = await this.prisma.crop.findUnique({
      where: { id },
      include: {
        field: true,
        inputs: { orderBy: { createdAt: 'desc' } },
        scoutingLogs: { orderBy: { createdAt: 'desc' } },
        harvestLogs: { orderBy: { createdAt: 'desc' } },
      },
    });
    if (!crop) {
      throw new NotFoundException('Crop not found');
    }
    return crop;
  }

  async update(id: string, dto: UpdateCropDto) {
    await this.findOne(id);
    return this.prisma.crop.update({
      where: { id },
      data: {
        name: dto.name,
        status: dto.status,
        actualYield: dto.actualYield ? parseFloat(dto.actualYield.toString()) : undefined,
        harvestedAt: dto.harvestedAt ? new Date(dto.harvestedAt) : undefined,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.crop.delete({
      where: { id },
    });
  }

  // --- Sub-operations ---

  async logInput(cropId: string, dto: CreateCropInputDto) {
    await this.findOne(cropId);

    const input = await this.prisma.cropInput.create({
      data: {
        cropId,
        inventoryId: dto.inventoryId,
        inputType: dto.inputType,
        productName: dto.productName,
        quantity: dto.quantity,
        unit: dto.unit,
        applicationMethod: dto.applicationMethod,
        appliedBy: dto.appliedBy,
        notes: dto.notes,
      },
    });

    // If linked to an inventory item, deduct stock and record stock movement
    if (dto.inventoryId) {
      const item = await this.prisma.inventory.findUnique({ where: { id: dto.inventoryId } });
      if (item) {
        const newQty = Math.max(0, item.quantity - dto.quantity);
        await this.prisma.inventory.update({
          where: { id: dto.inventoryId },
          data: { quantity: newQty },
        });

        await this.prisma.stockMovement.create({
          data: {
            inventoryId: dto.inventoryId,
            type: StockMovementType.OUT,
            quantity: dto.quantity,
            reason: `Applied to crop ${cropId}: ${dto.productName}`,
            performedBy: dto.appliedBy,
          },
        });
      }
    }

    return input;
  }

  async logScouting(cropId: string, dto: CreateScoutingLogDto) {
    await this.findOne(cropId);
    return this.prisma.scoutingLog.create({
      data: {
        cropId,
        inspector: dto.inspector,
        pestPresence: dto.pestPresence,
        diseasePresence: dto.diseasePresence,
        weedLevel: dto.weedLevel,
        overallHealth: dto.overallHealth || 'Good',
        notes: dto.notes,
        photoUrl: dto.photoUrl,
      },
    });
  }

  async logHarvest(cropId: string, dto: CreateHarvestLogDto) {
    const crop = await this.findOne(cropId);

    const harvest = await this.prisma.harvestLog.create({
      data: {
        cropId,
        harvestedQty: dto.harvestedQty,
        unit: dto.unit,
        harvestedBy: dto.harvestedBy,
        storageId: dto.storageId,
        grade: dto.grade,
        notes: dto.notes,
      },
    });

    // Update crop status to HARVESTED & set actualYield
    await this.prisma.crop.update({
      where: { id: cropId },
      data: {
        status: CropStatus.HARVESTED,
        actualYield: dto.harvestedQty,
        harvestedAt: new Date(),
      },
    });

    // If storage location provided, log StorageMovement
    if (dto.storageId) {
      const storage = await this.prisma.storage.findUnique({ where: { id: dto.storageId } });
      if (storage) {
        await this.prisma.storage.update({
          where: { id: dto.storageId },
          data: { currentQty: storage.currentQty + dto.harvestedQty },
        });

        await this.prisma.storageMovement.create({
          data: {
            storageId: dto.storageId,
            movementType: MovementType.LOADING,
            commodity: crop.name,
            quantity: dto.harvestedQty,
            operator: dto.harvestedBy,
          },
        });
      }
    }

    // If sale price provided, log Finance Income record
    if (dto.salePriceTotal && crop.field.farmId) {
      await this.prisma.finance.create({
        data: {
          type: TransactionType.INCOME,
          category: FinanceCategory.CROP_SALES,
          amount: dto.salePriceTotal,
          date: new Date(),
          description: `Harvest sale for ${crop.name} (${dto.harvestedQty} ${dto.unit})`,
          farmId: crop.field.farmId,
        },
      });
    }

    return harvest;
  }

  async getMetrics(farmId?: string) {
    const where = farmId ? { field: { farmId } } : {};
    const [total, growing, harvested, failed] = await Promise.all([
      this.prisma.crop.count({ where }),
      this.prisma.crop.count({ where: { ...where, status: CropStatus.GROWING } }),
      this.prisma.crop.count({ where: { ...where, status: CropStatus.HARVESTED } }),
      this.prisma.crop.count({ where: { ...where, status: CropStatus.FAILED } }),
    ]);

    const crops = await this.prisma.crop.findMany({ where });
    const totalPlantedAcres = crops.reduce((acc, c) => acc + (c.acreage || 0), 0);
    const expectedYieldTons = crops.reduce((acc, c) => acc + (c.expectedYield || 0), 0) / 1000;

    return {
      totalCropCycles: total,
      activeGrowingCount: growing,
      harvestedCount: harvested,
      failedCount: failed,
      totalPlantedAcres,
      expectedYieldTons,
    };
  }
}
