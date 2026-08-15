import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { FieldStatus } from '@prisma/client';

export class CreateFieldDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsString()
  @IsNotEmpty()
  farmId!: string;

  @IsNumber()
  @Min(0.1)
  size!: number;

  @IsOptional()
  @IsString()
  cropType?: string;

  @IsOptional()
  @IsEnum(FieldStatus)
  status?: FieldStatus;

  @IsOptional()
  @IsString()
  coords?: string;

  @IsOptional()
  @IsString()
  soil?: string;

  @IsOptional()
  @IsString()
  drainage?: string;
}

export class UpdateFieldDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsNumber()
  @Min(0.1)
  size?: number;

  @IsOptional()
  @IsString()
  cropType?: string;

  @IsOptional()
  @IsEnum(FieldStatus)
  status?: FieldStatus;

  @IsOptional()
  @IsString()
  coords?: string;
}
