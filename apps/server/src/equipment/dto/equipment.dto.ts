import { IsEnum, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { EquipmentStatus } from '@prisma/client';

export class CreateEquipmentDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsString()
  @IsNotEmpty()
  type!: string;

  @IsString()
  @IsNotEmpty()
  farmId!: string;

  @IsOptional()
  @IsEnum(EquipmentStatus)
  status?: EquipmentStatus;

  @IsOptional()
  @IsString()
  serialNumber?: string;

  @IsOptional()
  @IsInt()
  modelYear?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  currentHours?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  fuelLevel?: number;

  @IsOptional()
  @IsString()
  assignedOperator?: string;

  @IsOptional()
  @IsString()
  lastServiceDate?: string;

  @IsOptional()
  @IsString()
  nextServiceDate?: string;
}

export class UpdateEquipmentDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsEnum(EquipmentStatus)
  status?: EquipmentStatus;

  @IsOptional()
  @IsNumber()
  currentHours?: number;

  @IsOptional()
  @IsNumber()
  fuelLevel?: number;

  @IsOptional()
  @IsString()
  assignedOperator?: string;
}
