import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { StorageType } from '@prisma/client';

export class CreateStorageDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsEnum(StorageType)
  type!: StorageType;

  @IsNumber()
  @Min(0.1)
  capacity!: number;

  @IsString()
  @IsNotEmpty()
  capacityUnit!: string;

  @IsString()
  @IsNotEmpty()
  farmId!: string;

  @IsOptional()
  @IsNumber()
  currentQty?: number;

  @IsOptional()
  @IsNumber()
  moisture?: number;

  @IsOptional()
  @IsString()
  grade?: string;
}

export class UpdateStorageDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsNumber()
  capacity?: number;

  @IsOptional()
  @IsNumber()
  currentQty?: number;

  @IsOptional()
  @IsNumber()
  moisture?: number;

  @IsOptional()
  @IsString()
  grade?: string;

  @IsOptional()
  @IsString()
  storageStatus?: string;
}
