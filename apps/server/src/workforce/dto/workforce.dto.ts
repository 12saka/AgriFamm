import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { WorkforceRole, WorkforceStatus } from '@prisma/client';

export class CreateWorkforceDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsEnum(WorkforceRole)
  role!: WorkforceRole;

  @IsString()
  @IsNotEmpty()
  farmId!: string;

  @IsOptional()
  @IsEnum(WorkforceStatus)
  status?: WorkforceStatus;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  email?: string;

  @IsOptional()
  @IsString()
  department?: string;

  @IsOptional()
  @IsString()
  contractType?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  hourlyRate?: number;
}

export class UpdateWorkforceDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsEnum(WorkforceRole)
  role?: WorkforceRole;

  @IsOptional()
  @IsEnum(WorkforceStatus)
  status?: WorkforceStatus;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  email?: string;

  @IsOptional()
  @IsString()
  department?: string;

  @IsOptional()
  @IsNumber()
  hourlyRate?: number;
}
