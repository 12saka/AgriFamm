import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class WeatherQueryDto {
  @IsOptional()
  @IsNumber()
  lat?: number = -0.3031; // Nakuru default

  @IsOptional()
  @IsNumber()
  lon?: number = 36.08;

  @IsOptional()
  @IsString()
  farmId?: string;
}

export class CreateWeatherSensorDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsString()
  @IsNotEmpty()
  location!: string;

  @IsString()
  @IsNotEmpty()
  type!: string;

  @IsString()
  @IsNotEmpty()
  farmId!: string;

  @IsOptional()
  @IsString()
  frequency?: string;
}
