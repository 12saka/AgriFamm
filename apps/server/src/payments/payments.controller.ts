import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { InitiatePayHeroStkDto, CreateStripeCheckoutDto, InitiatePayHeroPayoutDto } from './dto/payment.dto';
import { PayHeroService } from './payhero/payhero.service';
import { PaginationQueryDto } from '../common/dto/pagination.dto';
import { PaymentMethod, PaymentStatus } from '@prisma/client';

@Controller('payments')
export class PaymentsController {
  constructor(
    private readonly paymentsService: PaymentsService,
    private readonly payHeroService: PayHeroService,
  ) {}

  // --- M-Pesa / PayHero ---

  @UseGuards(JwtAuthGuard)
  @Post('payhero/stkpush')
  initiateStk(@Body() dto: InitiatePayHeroStkDto) {
    return this.paymentsService.initiatePayHeroStk(dto);
  }

  @Post('payhero/callback')
  payHeroCallback(@Body() body: any) {
    return this.paymentsService.handlePayHeroCallback(body);
  }

  @UseGuards(JwtAuthGuard)
  @Post('payhero/payout')
  initiatePayout(@Body() dto: InitiatePayHeroPayoutDto) {
    return this.payHeroService.initiatePayout(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('payhero/status/:reference')
  getStatus(@Param('reference') reference: string) {
    return this.payHeroService.getTransactionStatus(reference);
  }

  // --- Stripe ---

  @UseGuards(JwtAuthGuard)
  @Post('stripe/checkout')
  createStripeCheckout(@Body() dto: CreateStripeCheckoutDto) {
    return this.paymentsService.initiateStripeCheckout(dto);
  }

  // --- Payment Ledgers & Summary ---

  @UseGuards(JwtAuthGuard)
  @Get()
  findAll(
    @Query() query: PaginationQueryDto,
    @Query('method') method?: PaymentMethod,
    @Query('status') status?: PaymentStatus,
  ) {
    return this.paymentsService.findAll({ ...query, method, status });
  }

  @UseGuards(JwtAuthGuard)
  @Get('summary')
  getSummary(@Query('farmId') farmId?: string) {
    return this.paymentsService.getSummary(farmId);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.paymentsService.findOne(id);
  }
}
