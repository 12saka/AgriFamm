import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { TransactionType, FinanceCategory } from '@prisma/client';

@Injectable()
export class FinanceService {
  constructor(private prisma: PrismaService) {}

  async create(data: any) {
    return this.prisma.finance.create({
      data: {
        type: data.type || TransactionType.EXPENSE,
        category: data.category || FinanceCategory.OTHER,
        amount: parseFloat(data.amount),
        date: data.date ? new Date(data.date) : new Date(),
        description: data.description,
        farmId: data.farmId,
      },
    });
  }

  async findAll(farmId: string) {
    return this.prisma.finance.findMany({
      where: { farmId },
      orderBy: { date: 'desc' },
    });
  }

  async findOne(id: string) {
    const transaction = await this.prisma.finance.findUnique({
      where: { id },
    });
    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }
    return transaction;
  }

  async update(id: string, data: any) {
    await this.findOne(id);
    return this.prisma.finance.update({
      where: { id },
      data: {
        type: data.type,
        category: data.category,
        amount: data.amount ? parseFloat(data.amount) : undefined,
        date: data.date ? new Date(data.date) : undefined,
        description: data.description,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.finance.delete({
      where: { id },
    });
  }
}
