import { IsDateString, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreateTreatmentDto {
  @IsString()
  @IsNotEmpty()
  medication!: string;

  @IsString()
  @IsNotEmpty()
  dosage!: string;

  @IsOptional()
  @IsString()
  route?: string;

  @IsOptional()
  @IsString()
  diagnosis?: string;

  @IsOptional()
  @IsString()
  vetName?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  withdrawalDays?: number;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class CreateVaccinationDto {
  @IsString()
  @IsNotEmpty()
  vaccineName!: string;

  @IsOptional()
  @IsString()
  batchNo?: string;

  @IsOptional()
  @IsString()
  administeredBy?: string;

  @IsOptional()
  @IsDateString()
  boosterDueDate?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class CreateVetVisitDto {
  @IsDateString()
  @IsNotEmpty()
  scheduledDate!: string;

  @IsString()
  @IsNotEmpty()
  purpose!: string;

  @IsOptional()
  @IsString()
  vetName?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class CreateCalvingDto {
  @IsOptional()
  @IsString()
  damId?: string;

  @IsOptional()
  @IsString()
  sireId?: string;

  @IsOptional()
  @IsString()
  calfTagId?: string;

  @IsOptional()
  @IsDateString()
  birthDate?: string;

  @IsOptional()
  @IsNumber()
  birthWeight?: number;

  @IsOptional()
  @IsString()
  complications?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
