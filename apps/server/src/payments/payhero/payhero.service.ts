import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import axios from 'axios';
import { InitiatePayHeroStkDto, InitiatePayHeroPayoutDto } from '../dto/payment.dto';

@Injectable()
export class PayHeroService {
  private readonly logger = new Logger(PayHeroService.name);
  private readonly apiUrl: string;
  private readonly username: string;
  private readonly password: string;
  private readonly channelId: number;
  private readonly callbackUrl: string;

  constructor() {
    this.apiUrl = process.env.PAYHERO_API_URL || 'https://backend.payhero.co.ke/api/v2';
    this.username = process.env.PAYHERO_API_USERNAME || '';
    this.password = process.env.PAYHERO_API_PASSWORD || '';
    this.channelId = Number(process.env.PAYHERO_CHANNEL_ID) || 100;
    this.callbackUrl = process.env.PAYHERO_CALLBACK_URL || 'https://api.agrifamm.com/api/payments/payhero/callback';
  }

  private getAuthHeader(): string {
    const credentials = `${this.username}:${this.password}`;
    return `Basic ${Buffer.from(credentials).toString('base64')}`;
  }

  async initiateStkPush(dto: InitiatePayHeroStkDto) {
    if (!this.username || !this.password) {
      this.logger.warn(`[STUB PAYHERO STK] Phone: ${dto.phoneNumber} | Amount: KSh ${dto.amount}`);
      return {
        success: true,
        message: 'STK Push initiated successfully (Stub Mode). Check phone for M-Pesa PIN prompt.',
        checkoutRequestId: `PAYHERO-STUB-${Date.now()}`,
        reference: dto.externalReference || `REF-${Date.now()}`,
      };
    }

    try {
      const payload = {
        amount: dto.amount,
        phone_number: dto.phoneNumber,
        channel_id: this.channelId,
        provider: 'm-pesa',
        external_reference: dto.externalReference || `REF-${Date.now()}`,
        callback_url: this.callbackUrl,
      };

      const response = await axios.post(`${this.apiUrl}/payments`, payload, {
        headers: {
          Authorization: this.getAuthHeader(),
          'Content-Type': 'application/json',
        },
      });

      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      this.logger.error('PayHero STK Push failed:', error.response?.data || error.message);
      throw new BadRequestException(error.response?.data?.message || 'PayHero STK Push failed');
    }
  }

  async initiatePayout(dto: InitiatePayHeroPayoutDto) {
    if (!this.username || !this.password) {
      this.logger.warn(`[STUB PAYHERO PAYOUT] Phone: ${dto.phoneNumber} | Amount: KSh ${dto.amount}`);
      return {
        success: true,
        message: `B2C Payout of KSh ${dto.amount} sent to ${dto.phoneNumber} (Stub Mode).`,
        transactionId: `B2C-STUB-${Date.now()}`,
      };
    }

    try {
      const payload = {
        amount: dto.amount,
        phone_number: dto.phoneNumber,
        channel_id: this.channelId,
        provider: 'm-pesa',
        external_reference: `PAYOUT-${Date.now()}`,
        callback_url: `${this.callbackUrl}/payout`,
      };

      const response = await axios.post(`${this.apiUrl}/disbursements`, payload, {
        headers: {
          Authorization: this.getAuthHeader(),
          'Content-Type': 'application/json',
        },
      });

      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      this.logger.error('PayHero Payout failed:', error.response?.data || error.message);
      throw new BadRequestException(error.response?.data?.message || 'PayHero Payout failed');
    }
  }

  async getTransactionStatus(reference: string) {
    if (!this.username || !this.password) {
      return { status: 'COMPLETED', reference, amount: 1000, provider: 'PAYHERO' };
    }

    try {
      const response = await axios.get(`${this.apiUrl}/payments?external_reference=${reference}`, {
        headers: { Authorization: this.getAuthHeader() },
      });
      return response.data;
    } catch (error: any) {
      throw new BadRequestException('Could not query PayHero transaction status');
    }
  }
}
