import { IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateSoilTestDto {
  @IsNumber()
  nitrogen!: number;

  @IsNumber()
  phosphorus!: number;

  @IsNumber()
  potassium!: number;

  @IsNumber()
  pH!: number;

  @IsNumber()
  moisture!: number;

  @IsOptional()
  @IsString()
  testedBy?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
