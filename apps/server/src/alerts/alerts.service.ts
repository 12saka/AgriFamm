import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { SmsService } from '../sms/sms.service';
import { FirebaseService } from '../firebase/firebase.service';
import { AlertSeverity, AlertStatus } from '@prisma/client';
import { CreateAlertDto, CreateAlertRuleDto } from './dto/alert.dto';
import { PaginationQueryDto } from '../common/dto/pagination.dto';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { Parser } = require('json2csv');

@Injectable()
export class AlertsService {
  constructor(
    private prisma: PrismaService,
    private smsService: SmsService,
    private firebaseService: FirebaseService,
  ) {}

  async create(dto: CreateAlertDto) {
    const alert = await this.prisma.alert.create({
      data: {
        title: dto.title,
        severity: dto.severity || AlertSeverity.MEDIUM,
        category: dto.category,
        status: dto.status || AlertStatus.ACTIVE,
        source: dto.source,
        affectedAsset: dto.affectedAsset,
        recommendedAction: dto.recommendedAction,
        farmId: dto.farmId,
      },
    });

    // Auto-trigger notifications based on severity
    if (dto.severity === AlertSeverity.CRITICAL) {
      await this.smsService.sendAlertNotification('+254-712-345678', alert.title, 'CRITICAL');
    } else if (dto.severity === AlertSeverity.HIGH) {
      await this.firebaseService.sendPushNotification(
        'sample-fcm-token',
        `High Severity Alert: ${alert.title}`,
        alert.recommendedAction || alert.category,
      );
    }

    return alert;
  }

  async findAll(query: PaginationQueryDto & { severity?: AlertSeverity; status?: AlertStatus; category?: string }) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 20;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (query.farmId) where.farmId = query.farmId;
    if (query.severity) where.severity = query.severity;
    if (query.status) where.status = query.status;
    if (query.category) where.category = query.category;

    if (query.search) {
      where.OR = [
        { title: { contains: query.search, mode: 'insensitive' } },
        { category: { contains: query.search, mode: 'insensitive' } },
        { affectedAsset: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.alert.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [query.sortBy || 'createdAt']: query.sortOrder || 'desc' },
      }),
      this.prisma.alert.count({ where }),
    ]);

    return {
      data,
      meta: { page, limit, total },
    };
  }

  async resolve(id: string) {
    const alert = await this.prisma.alert.findUnique({ where: { id } });
    if (!alert) throw new NotFoundException('Alert not found');

    return this.prisma.alert.update({
      where: { id },
      data: { status: AlertStatus.RESOLVED },
    });
  }

  async dismiss(id: string) {
    const alert = await this.prisma.alert.findUnique({ where: { id } });
    if (!alert) throw new NotFoundException('Alert not found');

    return this.prisma.alert.update({
      where: { id },
      data: { status: AlertStatus.DISMISSED },
    });
  }

  // --- Alert Threshold Rules ---

  async createRule(dto: CreateAlertRuleDto) {
    return this.prisma.alertRule.create({
      data: {
        name: dto.name,
        metric: dto.metric,
        operator: dto.operator,
        threshold: dto.threshold,
        severity: dto.severity || AlertSeverity.MEDIUM,
        enabled: dto.enabled ?? true,
        farmId: dto.farmId,
      },
    });
  }

  async getRules(farmId?: string) {
    const where = farmId ? { farmId } : {};
    return this.prisma.alertRule.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
  }

  async getMetrics(farmId?: string) {
    const where = farmId ? { farmId } : {};
    const [total, critical, high, active, resolved] = await Promise.all([
      this.prisma.alert.count({ where }),
      this.prisma.alert.count({ where: { ...where, severity: AlertSeverity.CRITICAL } }),
      this.prisma.alert.count({ where: { ...where, severity: AlertSeverity.HIGH } }),
      this.prisma.alert.count({ where: { ...where, status: AlertStatus.ACTIVE } }),
      this.prisma.alert.count({ where: { ...where, status: AlertStatus.RESOLVED } }),
    ]);

    return {
      totalIncidents: total,
      criticalCount: critical,
      highCount: high,
      activeCount: active,
      resolvedCount: resolved,
    };
  }

  async generateCsvReport(farmId?: string): Promise<string> {
    const where = farmId ? { farmId } : {};
    const alerts = await this.prisma.alert.findMany({ where, orderBy: { createdAt: 'desc' } });

    const data = alerts.map((a) => ({
      ID: a.id,
      Title: a.title,
      Severity: a.severity,
      Category: a.category,
      Status: a.status,
      Source: a.source || 'N/A',
      AffectedAsset: a.affectedAsset || 'N/A',
      RecommendedAction: a.recommendedAction || 'N/A',
      CreatedAt: a.createdAt.toISOString(),
    }));

    const json2csvParser = new Parser();
    return json2csvParser.parse(data);
  }
}
