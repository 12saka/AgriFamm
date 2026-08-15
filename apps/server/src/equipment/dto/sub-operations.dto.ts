import { IsDateString, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreateServiceLogDto {
  @IsString()
  @IsNotEmpty()
  serviceType!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  cost?: number;

  @IsOptional()
  @IsString()
  performedBy?: string;

  @IsOptional()
  @IsString()
  partsReplaced?: string;

  @IsOptional()
  @IsDateString()
  nextDueDate?: string;
}

export class CreateFuelLogDto {
  @IsNumber()
  @Min(0.1)
  litres!: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  costPerLitre?: number;

  @IsOptional()
  @IsString()
  operator?: string;

  @IsOptional()
  @IsNumber()
  odometerReading?: number;

  @IsOptional()
  @IsString()
  notes?: string;
}
