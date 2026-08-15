import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CopilotChatDto {
  @IsString()
  @IsNotEmpty()
  message!: string;

  @IsOptional()
  @IsString()
  farmId?: string;

  @IsOptional()
  @IsString()
  context?: string; // CROPS | LIVESTOCK | FINANCE | FLEET
}
