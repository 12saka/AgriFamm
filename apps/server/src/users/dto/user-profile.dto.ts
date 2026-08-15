import { IsDateString, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  bio?: string;

  @IsOptional()
  @IsString()
  avatarUrl?: string;

  @IsOptional()
  @IsString()
  fcmToken?: string;
}

export class UploadUserDocumentDto {
  @IsString()
  @IsNotEmpty()
  title!: string;

  @IsString()
  @IsNotEmpty()
  docType!: string; // License, Certificate, Permit

  @IsString()
  @IsNotEmpty()
  fileUrl!: string;

  @IsOptional()
  @IsDateString()
  expiryDate?: string;
}
