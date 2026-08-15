import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  UseGuards,
  Req,
} from '@nestjs/common';
import { ReportsService } from './reports.service';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { GenerateReportDto, CreateReportScheduleDto } from './dto/report.dto';
import { PaginationQueryDto } from '../common/dto/pagination.dto';

@UseGuards(JwtAuthGuard)
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Post('generate')
  generateReport(@Req() req: any, @Body() dto: GenerateReportDto) {
    const authorId = req.user?.id || 'admin-id';
    return this.reportsService.generateReport(authorId, dto);
  }

  @Get()
  findAll(@Query() query: PaginationQueryDto) {
    return this.reportsService.findAll(query);
  }

  @Get('schedules')
  getSchedules(@Query('farmId') farmId?: string) {
    return this.reportsService.getSchedules(farmId);
  }

  @Post('schedule')
  createSchedule(@Body() dto: CreateReportScheduleDto) {
    return this.reportsService.createSchedule(dto);
  }
}
