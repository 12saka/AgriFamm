import { Module } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { PaymentsController } from './payments.controller';
import { PayHeroService } from './payhero/payhero.service';
import { StripeService } from './stripe/stripe.service';

@Module({
  controllers: [PaymentsController],
  providers: [PaymentsService, PayHeroService, StripeService],
  exports: [PaymentsService, PayHeroService, StripeService],
})
export class PaymentsModule {}
