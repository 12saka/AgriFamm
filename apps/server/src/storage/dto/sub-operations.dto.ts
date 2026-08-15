import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { MovementType } from '@prisma/client';

export class CreateStorageMovementDto {
  @IsEnum(MovementType)
  movementType!: MovementType;

  @IsString()
  @IsNotEmpty()
  commodity!: string;

  @IsNumber()
  @Min(0.01)
  quantity!: number;

  @IsOptional()
  @IsString()
  vehicle?: string;

  @IsOptional()
  @IsString()
  operator?: string;
}
