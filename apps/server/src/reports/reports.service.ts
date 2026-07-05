import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  async getSummary(farmId: string) {
    const fieldsCount = await this.prisma.field.count({ where: { farmId } });
    const cropsCount = await this.prisma.crop.count({
      where: { field: { farmId } },
    });
    const livestockCount = await this.prisma.livestock.count({ where: { farmId } });
    const workforceCount = await this.prisma.workforce.count({ where: { farmId } });

    const financeRecords = await this.prisma.finance.findMany({
      where: { farmId },
    });

    let totalIncome = 0;
    let totalExpense = 0;
    financeRecords.forEach((record) => {
      if (record.type === 'INCOME') {
        totalIncome += record.amount;
      } else {
        totalExpense += record.amount;
      }
    });

    const inventoryItems = await this.prisma.inventory.findMany({
      where: { farmId },
    });

    return {
      farmId,
      counts: {
        fields: fieldsCount,
        crops: cropsCount,
        livestock: livestockCount,
        workforce: workforceCount,
      },
      finance: {
        totalIncome,
        totalExpense,
        netProfit: totalIncome - totalExpense,
      },
      inventory: {
        totalItemsCount: inventoryItems.length,
        categories: inventoryItems.reduce((acc: any, item) => {
          acc[item.category] = (acc[item.category] || 0) + item.quantity;
          return acc;
        }, {}),
      },
    };
  }
}
