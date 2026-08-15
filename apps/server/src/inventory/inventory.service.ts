import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { EmailService } from '../email/email.service';
import { StockMovementType } from '@prisma/client';
import { CreateInventoryDto, UpdateInventoryDto } from './dto/inventory.dto';
import { CreateStockMovementDto, ReorderInventoryDto } from './dto/sub-operations.dto';
import { PaginationQueryDto } from '../common/dto/pagination.dto';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { Parser } = require('json2csv');

@Injectable()
export class InventoryService {
  constructor(
    private prisma: PrismaService,
    private emailService: EmailService,
  ) {}

  async create(dto: CreateInventoryDto) {
    return this.prisma.inventory.create({
      data: {
        name: dto.name,
        category: dto.category,
        quantity: parseFloat(dto.quantity.toString()),
        unit: dto.unit,
        reorderLevel: dto.reorderLevel ? parseFloat(dto.reorderLevel.toString()) : 10,
        cost: dto.cost ? parseFloat(dto.cost.toString()) : null,
        supplier: dto.supplier,
        batchNo: dto.batchNo,
        expiryDate: dto.expiryDate ? new Date(dto.expiryDate) : null,
        storageId: dto.storageId,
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
        { supplier: { contains: query.search, mode: 'insensitive' } },
        { batchNo: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.inventory.findMany({
        where,
        skip,
        take: limit,
        include: { storage: true },
        orderBy: { [query.sortBy || 'createdAt']: query.sortOrder || 'desc' },
      }),
      this.prisma.inventory.count({ where }),
    ]);

    return {
      data,
      meta: { page, limit, total },
    };
  }

  async findOne(id: string) {
    const item = await this.prisma.inventory.findUnique({
      where: { id },
      include: {
        storage: true,
        movements: { orderBy: { createdAt: 'desc' } },
      },
    });
    if (!item) {
      throw new NotFoundException('Inventory item not found');
    }
    return item;
  }

  async update(id: string, dto: UpdateInventoryDto) {
    await this.findOne(id);
    return this.prisma.inventory.update({
      where: { id },
      data: {
        name: dto.name,
        quantity: dto.quantity ? parseFloat(dto.quantity.toString()) : undefined,
        unit: dto.unit,
        reorderLevel: dto.reorderLevel ? parseFloat(dto.reorderLevel.toString()) : undefined,
        cost: dto.cost ? parseFloat(dto.cost.toString()) : undefined,
        supplier: dto.supplier,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.inventory.delete({
      where: { id },
    });
  }

  // --- Sub-operations ---

  async addMovement(inventoryId: string, dto: CreateStockMovementDto) {
    const item = await this.findOne(inventoryId);

    const movement = await this.prisma.stockMovement.create({
      data: {
        inventoryId,
        type: dto.type,
        quantity: dto.quantity,
        reason: dto.reason,
        performedBy: dto.performedBy,
      },
    });

    const newQty = dto.type === StockMovementType.IN
      ? item.quantity + dto.quantity
      : Math.max(0, item.quantity - dto.quantity);

    await this.prisma.inventory.update({
      where: { id: inventoryId },
      data: { quantity: newQty },
    });

    return movement;
  }

  async getMovements(inventoryId: string) {
    await this.findOne(inventoryId);
    return this.prisma.stockMovement.findMany({
      where: { inventoryId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async reorder(inventoryId: string, dto: ReorderInventoryDto) {
    const item = await this.findOne(inventoryId);
    const supplierEmail = dto.supplierEmail || 'supplier@yara.com';

    await this.emailService.sendEmail(
      supplierEmail,
      `[AgriFamm Purchase Reorder] ${item.name}`,
      `
        <h2>Purchase Reorder Request</h2>
        <p><strong>Item:</strong> ${item.name}</p>
        <p><strong>Category:</strong> ${item.category}</p>
        <p><strong>Quantity Requested:</strong> ${dto.reorderQuantity} ${item.unit}</p>
        <p><strong>Notes:</strong> ${dto.notes || 'Standard restock order.'}</p>
      `,
    );

    return {
      message: `Purchase reorder request for ${dto.reorderQuantity} ${item.unit} of ${item.name} sent to ${supplierEmail}.`,
    };
  }

  async getMetrics(farmId?: string) {
    const where = farmId ? { farmId } : {};
    const items = await this.prisma.inventory.findMany({ where });

    const totalItems = items.length;
    const totalValuationKES = items.reduce((acc, i) => acc + (i.quantity * (i.cost || 0)), 0);
    const lowStockCount = items.filter((i) => i.quantity <= (i.reorderLevel || 10)).length;

    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 3600 * 1000);
    const expiringCount = items.filter((i) => i.expiryDate && i.expiryDate <= thirtyDaysFromNow).length;

    return {
      totalItems,
      totalValuationKES,
      lowStockCount,
      expiringCount,
    };
  }

  // --- CSV Export Engine ---

  async generateCsvReport(farmId?: string): Promise<string> {
    const where = farmId ? { farmId } : {};
    const items = await this.prisma.inventory.findMany({
      where,
      include: { storage: true },
    });

    const data = items.map((i) => ({
      ID: i.id,
      Name: i.name,
      Category: i.category,
      Quantity: i.quantity,
      Unit: i.unit,
      ReorderLevel: i.reorderLevel,
      CostPerUnit: i.cost,
      TotalValue: i.quantity * (i.cost || 0),
      Supplier: i.supplier || 'N/A',
      StorageLocation: i.storage ? i.storage.name : 'N/A',
    }));

    const json2csvParser = new Parser();
    return json2csvParser.parse(data);
  }
}
