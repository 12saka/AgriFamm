import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import Stripe from 'stripe';
import { CreateStripeCheckoutDto } from '../dto/payment.dto';

@Injectable()
export class StripeService {
  private readonly logger = new Logger(StripeService.name);
  private stripe: Stripe | null = null;

  constructor() {
    const secretKey = process.env.STRIPE_SECRET_KEY;
    if (secretKey) {
      this.stripe = new Stripe(secretKey, {
        apiVersion: '2023-10-16' as any,
      });
    } else {
      this.logger.warn('STRIPE_SECRET_KEY not configured. Stripe operations will run in stub mode.');
    }
  }

  async createCheckoutSession(dto: CreateStripeCheckoutDto) {
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';

    if (!this.stripe) {
      this.logger.warn(`[STUB STRIPE CHECKOUT] Plan: ${dto.planId} | Farm: ${dto.farmId}`);
      return {
        sessionId: `cs_stub_${Date.now()}`,
        url: `${frontendUrl}/settings?payment=success&plan=${dto.planId}`,
      };
    }

    try {
      const priceMap: Record<string, number> = {
        STARTER: 900,       // $9.00
        PROFESSIONAL: 2900, // $29.00
        BUSINESS: 7900,     // $79.00
        ENTERPRISE: 29900,  // $299.00
      };

      const amountCents = priceMap[dto.planId] || 2900;

      const session = await this.stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [
          {
            price_data: {
              currency: 'usd',
              product_data: {
                name: `AgriFamm ${dto.planId} Subscription`,
                description: 'Enterprise smart farming operations suite',
              },
              unit_amount: amountCents,
              recurring: { interval: 'month' },
            },
            quantity: 1,
          },
        ],
        mode: 'subscription',
        success_url: dto.successUrl || `${frontendUrl}/settings?payment=success&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: dto.cancelUrl || `${frontendUrl}/settings?payment=cancelled`,
        metadata: {
          farmId: dto.farmId,
          planId: dto.planId,
        },
      });

      return {
        sessionId: session.id,
        url: session.url,
      };
    } catch (error: any) {
      this.logger.error('Stripe Checkout Session creation failed:', error);
      throw new BadRequestException(error.message || 'Stripe Checkout Session creation failed');
    }
  }

  async createCustomerPortalSession(customerId: string) {
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';

    if (!this.stripe) {
      return { url: `${frontendUrl}/settings` };
    }

    try {
      const session = await this.stripe.billingPortal.sessions.create({
        customer: customerId,
        return_url: `${frontendUrl}/settings`,
      });
      return { url: session.url };
    } catch (error: any) {
      throw new BadRequestException('Stripe Portal session creation failed');
    }
  }
}
