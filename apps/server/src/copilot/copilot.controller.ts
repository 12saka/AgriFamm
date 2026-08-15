import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { CopilotService } from './copilot.service';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { CopilotChatDto } from './dto/copilot.dto';

@UseGuards(JwtAuthGuard)
@Controller('copilot')
export class CopilotController {
  constructor(private readonly copilotService: CopilotService) {}

  @Post('chat')
  chat(@Body() dto: CopilotChatDto) {
    return this.copilotService.chat(dto);
  }

  @Get('digital-twin/:farmId')
  getDigitalTwin(@Param('farmId') farmId: string) {
    return this.copilotService.getDigitalTwin(farmId);
  }
}
