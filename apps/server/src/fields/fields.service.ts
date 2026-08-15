import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { FieldStatus } from '@prisma/client';
import { CreateFieldDto, UpdateFieldDto } from './dto/field.dto';
import { CreateSoilTestDto } from './dto/sub-operations.dto';
import { PaginationQueryDto } from '../common/dto/pagination.dto';

@Injectable()
export class FieldsService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateFieldDto) {
    return this.prisma.field.create({
      data: {
        name: dto.name,
        farmId: dto.farmId,
        size: parseFloat(dto.size.toString()),
        cropType: dto.cropType,
        status: dto.status || FieldStatus.ACTIVE,
        coords: dto.coords,
        soil: dto.soil,
        drainage: dto.drainage,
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
        { cropType: { contains: query.search, mode: 'insensitive' } },
        { soil: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.field.findMany({
        where,
        skip,
        take: limit,
        include: { crops: true, soilTests: { orderBy: { createdAt: 'desc' }, take: 1 } },
        orderBy: { [query.sortBy || 'createdAt']: query.sortOrder || 'desc' },
      }),
      this.prisma.field.count({ where }),
    ]);

    return {
      data,
      meta: { page, limit, total },
    };
  }

  async findOne(id: string) {
    const field = await this.prisma.field.findUnique({
      where: { id },
      include: {
        crops: true,
        soilTests: { orderBy: { createdAt: 'desc' } },
      },
    });
    if (!field) {
      throw new NotFoundException('Field not found');
    }
    return field;
  }

  async update(id: string, dto: UpdateFieldDto) {
    await this.findOne(id);
    return this.prisma.field.update({
      where: { id },
      data: {
        name: dto.name,
        size: dto.size ? parseFloat(dto.size.toString()) : undefined,
        cropType: dto.cropType,
        status: dto.status,
        coords: dto.coords,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.field.delete({
      where: { id },
    });
  }

  // --- Sub-operations ---

  async addSoilTest(fieldId: string, dto: CreateSoilTestDto) {
    await this.findOne(fieldId);
    return this.prisma.soilTest.create({
      data: {
        fieldId,
        nitrogen: dto.nitrogen,
        phosphorus: dto.phosphorus,
        potassium: dto.potassium,
        pH: dto.pH,
        moisture: dto.moisture,
        testedBy: dto.testedBy,
        notes: dto.notes,
      },
    });
  }

  async getSoilTests(fieldId: string) {
    await this.findOne(fieldId);
    return this.prisma.soilTest.findMany({
      where: { fieldId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getMetrics(farmId?: string) {
    const where = farmId ? { farmId } : {};
    const fields = await this.prisma.field.findMany({ where, include: { soilTests: { take: 1 } } });

    const totalPlots = fields.length;
    const totalAreaHectares = fields.reduce((acc, f) => acc + f.size, 0);
    const activePlots = fields.filter((f) => f.status === FieldStatus.ACTIVE).length;
    const cultivatedPercentage = totalPlots > 0 ? Math.round((activePlots / totalPlots) * 100) : 0;

    let avgPH = 6.5;
    let avgMoisture = 42;
    const validSoilTests = fields.map((f) => f.soilTests[0]).filter(Boolean);
    if (validSoilTests.length > 0) {
      avgPH = Math.round((validSoilTests.reduce((acc, st) => acc + st.pH, 0) / validSoilTests.length) * 10) / 10;
      avgMoisture = Math.round(validSoilTests.reduce((acc, st) => acc + st.moisture, 0) / validSoilTests.length);
    }

    return {
      totalFields: totalPlots,
      totalAreaHectares,
      activeFields: activePlots,
      cultivatedPercentage: `${cultivatedPercentage}%`,
      avgPH,
      avgMoisture: `${avgMoisture}%`,
    };
  }
}
