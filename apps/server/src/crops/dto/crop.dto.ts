import { IsDateString, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { CropStatus } from '@prisma/client';

export class CreateCropDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsString()
  @IsNotEmpty()
  fieldId!: string;

  @IsOptional()
  @IsString()
  variety?: string;

  @IsOptional()
  @IsEnum(CropStatus)
  status?: CropStatus;

  @IsOptional()
  @IsString()
  season?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  acreage?: number;

  @IsOptional()
  @IsString()
  agronomist?: string;

  @IsOptional()
  @IsDateString()
  plantedAt?: string;

  @IsOptional()
  @IsNumber()
  expectedYield?: number;
}

export class UpdateCropDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsEnum(CropStatus)
  status?: CropStatus;

  @IsOptional()
  @IsNumber()
  actualYield?: number;

  @IsOptional()
  @IsDateString()
  harvestedAt?: string;
}
