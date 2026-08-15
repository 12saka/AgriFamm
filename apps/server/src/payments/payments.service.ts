import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { PayHeroService } from './payhero/payhero.service';
import { StripeService } from './stripe/stripe.service';
import { SmsService } from '../sms/sms.service';
import { PaymentMethod, PaymentStatus, TransactionType, FinanceCategory } from '@prisma/client';
import { InitiatePayHeroStkDto, CreateStripeCheckoutDto } from './dto/payment.dto';
import { PaginationQueryDto } from '../common/dto/pagination.dto';

@Injectable()
export class PaymentsService {
  constructor(
    private prisma: PrismaService,
    private payHeroService: PayHeroService,
    private stripeService: StripeService,
    private smsService: SmsService,
  ) {}

  async initiatePayHeroStk(dto: InitiatePayHeroStkDto) {
    const ref = dto.externalReference || `REF-${Date.now()}`;

    // Create pending Payment record in DB
    const payment = await this.prisma.payment.create({
      data: {
        amount: dto.amount,
        currency: 'KES',
        method: PaymentMethod.PAYHERO,
        provider: 'PAYHERO',
        transactionRef: ref,
        status: PaymentStatus.PENDING,
        phone: dto.phoneNumber,
        description: dto.description || 'M-Pesa Mobile Payment',
        farmId: dto.farmId,
        userId: dto.userId,
      },
    });

    const stkResult = await this.payHeroService.initiateStkPush({
      ...dto,
      externalReference: ref,
    });

    return {
      paymentId: payment.id,
      transactionRef: ref,
      ...stkResult,
    };
  }

  async handlePayHeroCallback(payload: any) {
    const ref = payload.external_reference || payload.CheckoutRequestID;
    const isSuccess = payload.status === 'Success' || payload.ResultCode === 0;

    const payment = await this.prisma.payment.findFirst({
      where: {
        OR: [{ transactionRef: ref }, { id: ref }],
      },
    });

    if (!payment) {
      return { message: 'Payment record not found for webhook' };
    }

    const newStatus = isSuccess ? PaymentStatus.COMPLETED : PaymentStatus.FAILED;

    await this.prisma.payment.update({
      where: { id: payment.id },
      data: { status: newStatus },
    });

    if (isSuccess) {
      // 1. Send SMS receipt
      if (payment.phone) {
        await this.smsService.sendSms(
          payment.phone,
          `[AgriFamm Receipt] KSh ${payment.amount} payment received successfully. Ref: ${payment.transactionRef}. Thank you!`,
        );
      }

      // 2. Create Finance Income record if farmId is linked
      if (payment.farmId) {
        await this.prisma.finance.create({
          data: {
            type: TransactionType.INCOME,
            category: FinanceCategory.CROP_SALES,
            amount: payment.amount,
            date: new Date(),
            description: `M-Pesa Payment via PayHero (Ref: ${payment.transactionRef})`,
            farmId: payment.farmId,
          },
        });
      }
    }

    return { status: 'acknowledged' };
  }

  async initiateStripeCheckout(dto: CreateStripeCheckoutDto) {
    return this.stripeService.createCheckoutSession(dto);
  }

  async findAll(query: PaginationQueryDto & { method?: PaymentMethod; status?: PaymentStatus }) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 20;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (query.farmId) where.farmId = query.farmId;
    if (query.method) where.method = query.method;
    if (query.status) where.status = query.status;

    if (query.search) {
      where.OR = [
        { transactionRef: { contains: query.search, mode: 'insensitive' } },
        { phone: { contains: query.search, mode: 'insensitive' } },
        { description: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.payment.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [query.sortBy || 'createdAt']: query.sortOrder || 'desc' },
      }),
      this.prisma.payment.count({ where }),
    ]);

    return {
      data,
      meta: { page, limit, total },
    };
  }

  async findOne(id: string) {
    const payment = await this.prisma.payment.findUnique({ where: { id } });
    if (!payment) throw new NotFoundException('Payment record not found');
    return payment;
  }

  async getSummary(farmId?: string) {
    const where = farmId ? { farmId } : {};
    const payments = await this.prisma.payment.findMany({
      where: { ...where, status: PaymentStatus.COMPLETED },
    });

    const totalRevenueKES = payments.reduce((acc, p) => acc + p.amount, 0);
    const mpesaCount = payments.filter((p) => p.method === PaymentMethod.PAYHERO || p.method === PaymentMethod.MPESA).length;
    const stripeCount = payments.filter((p) => p.method === PaymentMethod.STRIPE).length;

    return {
      totalCompletedTransactions: payments.length,
      totalRevenueKES,
      mpesaCount,
      stripeCount,
    };
  }
}
