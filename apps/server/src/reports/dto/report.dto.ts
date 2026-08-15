import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class GenerateReportDto {
  @IsString()
  @IsNotEmpty()
  title!: string;

  @IsString()
  @IsNotEmpty()
  type!: string; // Financial, Crops, Livestock, Fleet, Inventory, Executive

  @IsString()
  @IsNotEmpty()
  farmId!: string;

  @IsOptional()
  @IsString()
  format?: string; // PDF | CSV
}

export class CreateReportScheduleDto {
  @IsString()
  @IsNotEmpty()
  reportType!: string;

  @IsString()
  @IsNotEmpty()
  frequency!: string; // Daily, Weekly, Monthly

  @IsString()
  @IsNotEmpty()
  recipients!: string; // Comma-separated emails

  @IsString()
  @IsNotEmpty()
  farmId!: string;

  @IsOptional()
  @IsBoolean()
  enabled?: boolean;
}
