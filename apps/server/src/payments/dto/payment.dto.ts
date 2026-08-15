import { IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class InitiatePayHeroStkDto {
  @IsString()
  @IsNotEmpty()
  phoneNumber!: string; // e.g. 0712345678 or 254712345678

  @IsNumber()
  @Min(1)
  amount!: number;

  @IsOptional()
  @IsString()
  externalReference?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  farmId?: string;

  @IsOptional()
  @IsString()
  userId?: string;
}

export class InitiatePayHeroPayoutDto {
  @IsString()
  @IsNotEmpty()
  phoneNumber!: string;

  @IsNumber()
  @Min(1)
  amount!: number;

  @IsOptional()
  @IsString()
  recipientName?: string;

  @IsOptional()
  @IsString()
  description?: string;
}

export class CreateStripeCheckoutDto {
  @IsString()
  @IsNotEmpty()
  planId!: string; // STARTER | PROFESSIONAL | BUSINESS | ENTERPRISE

  @IsString()
  @IsNotEmpty()
  farmId!: string;

  @IsOptional()
  @IsString()
  successUrl?: string;

  @IsOptional()
  @IsString()
  cancelUrl?: string;
}
