import { IsDateString, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { ListingStatus, ContractStatus } from '@prisma/client';

export class CreateListingDto {
  @IsString()
  @IsNotEmpty()
  title!: string;

  @IsString()
  @IsNotEmpty()
  category!: string;

  @IsString()
  @IsNotEmpty()
  quantity!: string;

  @IsNumber()
  @Min(0.01)
  pricePerUnit!: number;

  @IsString()
  @IsNotEmpty()
  farmId!: string;

  @IsOptional()
  @IsString()
  location?: string;

  @IsOptional()
  @IsString()
  grade?: string;

  @IsOptional()
  @IsEnum(ListingStatus)
  status?: ListingStatus;
}

export class CreateContractDto {
  @IsString()
  @IsNotEmpty()
  buyerName!: string;

  @IsString()
  @IsNotEmpty()
  produce!: string;

  @IsString()
  @IsNotEmpty()
  quantity!: string;

  @IsNumber()
  @Min(0.01)
  agreedPrice!: number;

  @IsString()
  @IsNotEmpty()
  farmId!: string;

  @IsOptional()
  @IsDateString()
  deliveryDate?: string;

  @IsOptional()
  @IsString()
  paymentTerms?: string;

  @IsOptional()
  @IsEnum(ContractStatus)
  status?: ContractStatus;
}

export class CreateCustomerDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsString()
  @IsNotEmpty()
  farmId!: string;

  @IsOptional()
  @IsString()
  company?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  email?: string;

  @IsOptional()
  @IsString()
  type?: string;

  @IsOptional()
  @IsString()
  status?: string;
}
