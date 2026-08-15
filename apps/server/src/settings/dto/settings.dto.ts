import { IsBoolean, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class UpdateFarmSettingsDto {
  @IsOptional()
  @IsString()
  farmName?: string;

  @IsOptional()
  @IsString()
  regNumber?: string;

  @IsOptional()
  @IsNumber()
  farmHectares?: number;

  @IsOptional()
  @IsString()
  farmLocation?: string;

  @IsOptional()
  @IsString()
  gpsCoords?: string;

  @IsOptional()
  @IsString()
  soilType?: string;

  @IsOptional()
  @IsString()
  waterSource?: string;

  @IsOptional()
  @IsString()
  climateZone?: string;
}

export class InviteTeamMemberDto {
  @IsString()
  @IsNotEmpty()
  email!: string;

  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsString()
  @IsNotEmpty()
  role!: string;

  @IsOptional()
  @IsString()
  phone?: string;
}

export class UpdateSecurityPolicyDto {
  @IsOptional()
  @IsBoolean()
  twoFactorEnabled?: boolean;

  @IsOptional()
  @IsString({ each: true })
  ipWhitelist?: string[];
}

export class UpdateRegionalPreferencesDto {
  @IsOptional()
  @IsString()
  currency?: string; // KSh | USD

  @IsOptional()
  @IsString()
  units?: string; // Metric | Imperial

  @IsOptional()
  @IsString()
  language?: string; // en | sw
}
