import { IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreateCropInputDto {
  @IsString()
  @IsNotEmpty()
  inputType!: string; // Fertilizer, Pesticide, Herbicide

  @IsString()
  @IsNotEmpty()
  productName!: string;

  @IsNumber()
  @Min(0.01)
  quantity!: number;

  @IsString()
  @IsNotEmpty()
  unit!: string;

  @IsOptional()
  @IsString()
  inventoryId?: string;

  @IsOptional()
  @IsString()
  applicationMethod?: string;

  @IsOptional()
  @IsString()
  appliedBy?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class CreateScoutingLogDto {
  @IsString()
  @IsNotEmpty()
  inspector!: string;

  @IsOptional()
  @IsString()
  pestPresence?: string;

  @IsOptional()
  @IsString()
  diseasePresence?: string;

  @IsOptional()
  @IsString()
  weedLevel?: string;

  @IsOptional()
  @IsString()
  overallHealth?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsString()
  photoUrl?: string;
}

export class CreateHarvestLogDto {
  @IsNumber()
  @Min(0.01)
  harvestedQty!: number;

  @IsString()
  @IsNotEmpty()
  unit!: string;

  @IsOptional()
  @IsString()
  harvestedBy?: string;

  @IsOptional()
  @IsString()
  storageId?: string;

  @IsOptional()
  @IsString()
  grade?: string;

  @IsOptional()
  @IsNumber()
  salePriceTotal?: number;

  @IsOptional()
  @IsString()
  notes?: string;
}
