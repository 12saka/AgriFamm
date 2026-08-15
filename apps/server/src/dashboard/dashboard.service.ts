import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { AnimalStatus, EquipmentStatus, TaskStatus, TransactionType, AlertSeverity, AlertStatus } from '@prisma/client';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getOverview(userId: string) {
    // Look up the authenticated user's primary farm
    const farm = await this.prisma.farm.findFirst({
      where: { ownerId: userId },
      include: { owner: { select: { name: true } } },
    });

    if (!farm) {
      return {
        farmName: null,
        ownerName: null,
        kpi: {
          activeFields: 0,
          activeCropCycles: 0,
          totalHerdSize: 0,
          livestockHealthRate: '100%',
          fleetSize: 0,
          fleetUptimeRate: '100%',
          storageUtilizationRate: '0%',
          activeAlerts: 0,
          criticalAlerts: 0,
          pendingTasks: 0,
          totalIncomeKES: 0,
          totalExpenseKES: 0,
          netProfitKES: 0,
        },
        weatherSummary: {
          location: 'Unknown',
          tempCelsius: 0,
          humidity: '0%',
          rainfallMm: 0,
          condition: 'N/A',
        },
      };
    }

    const farmId = farm.id;
    const farmFilter = { farmId };
    const fieldFarmFilter = { field: { farmId } };

    const [
      fieldsCount,
      cropsCount,
      livestockCount,
      healthyLivestockCount,
      equipmentCount,
      availableEquipmentCount,
      storageUnits,
      activeAlertsCount,
      criticalAlertsCount,
      pendingTasksCount,
      financeRecords,
    ] = await Promise.all([
      this.prisma.field.count({ where: farmFilter }),
      this.prisma.crop.count({ where: fieldFarmFilter }),
      this.prisma.livestock.count({ where: farmFilter }),
      this.prisma.livestock.count({ where: { ...farmFilter, status: AnimalStatus.HEALTHY } }),
      this.prisma.equipment.count({ where: farmFilter }),
      this.prisma.equipment.count({ where: { ...farmFilter, status: EquipmentStatus.AVAILABLE } }),
      this.prisma.storage.findMany({ where: farmFilter }),
      this.prisma.alert.count({ where: { ...farmFilter, status: AlertStatus.ACTIVE } }),
      this.prisma.alert.count({ where: { ...farmFilter, status: AlertStatus.ACTIVE, severity: AlertSeverity.CRITICAL } }),
      this.prisma.task.count({ where: { ...farmFilter, status: { not: TaskStatus.COMPLETED } } }),
      this.prisma.finance.findMany({ where: farmFilter }),
    ]);

    // Financial calculations
    const totalIncome = financeRecords
      .filter((f) => f.type === TransactionType.INCOME)
      .reduce((acc, f) => acc + f.amount, 0);

    const totalExpense = financeRecords
      .filter((f) => f.type === TransactionType.EXPENSE)
      .reduce((acc, f) => acc + f.amount, 0);

    const netProfitKES = totalIncome - totalExpense;

    // Storage capacity calculation
    const totalCap = storageUnits.reduce((acc, s) => acc + s.capacity, 0);
    const totalQty = storageUnits.reduce((acc, s) => acc + s.currentQty, 0);
    const storageUtilization = totalCap > 0 ? Math.round((totalQty / totalCap) * 100) : 0;

    const healthRate = livestockCount > 0 ? Math.round((healthyLivestockCount / livestockCount) * 100) : 100;
    const fleetUptime = equipmentCount > 0 ? Math.round((availableEquipmentCount / equipmentCount) * 100) : 100;

    return {
      farmName: farm.name,
      ownerName: farm.owner?.name || null,
      kpi: {
        activeFields: fieldsCount,
        activeCropCycles: cropsCount,
        totalHerdSize: livestockCount,
        livestockHealthRate: `${healthRate}%`,
        fleetSize: equipmentCount,
        fleetUptimeRate: `${fleetUptime}%`,
        storageUtilizationRate: `${storageUtilization}%`,
        activeAlerts: activeAlertsCount,
        criticalAlerts: criticalAlertsCount,
        pendingTasks: pendingTasksCount,
        totalIncomeKES: totalIncome,
        totalExpenseKES: totalExpense,
        netProfitKES,
      },
      weatherSummary: {
        location: farm.location || 'Unknown',
        tempCelsius: 22.4,
        humidity: '68%',
        rainfallMm: 12.5,
        condition: 'Partly Cloudy',
      },
    };
  }

  async getAnalytics(userId: string) {
    // Look up the authenticated user's primary farm
    const farm = await this.prisma.farm.findFirst({
      where: { ownerId: userId },
    });

    if (!farm) {
      return {
        financialChart: [],
        yieldProjection: [],
      };
    }

    const farmFilter = { farmId: farm.id };

    const finance = await this.prisma.finance.findMany({
      where: farmFilter,
      orderBy: { date: 'asc' },
    });

    const monthlyTrends: Record<string, { income: number; expense: number }> = {};

    finance.forEach((f) => {
      const monthKey = f.date.toISOString().substring(0, 7); // YYYY-MM
      if (!monthlyTrends[monthKey]) {
        monthlyTrends[monthKey] = { income: 0, expense: 0 };
      }
      if (f.type === TransactionType.INCOME) {
        monthlyTrends[monthKey].income += f.amount;
      } else {
        monthlyTrends[monthKey].expense += f.amount;
      }
    });

    const revenueExpenseChart = Object.keys(monthlyTrends).map((month) => ({
      month,
      income: monthlyTrends[month].income,
      expense: monthlyTrends[month].expense,
      net: monthlyTrends[month].income - monthlyTrends[month].expense,
    }));

    return {
      financialChart: revenueExpenseChart,
      yieldProjection: [],
    };
  }
}
