import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Response } from 'express';
import { AlertsService } from './alerts.service';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { CreateAlertDto, CreateAlertRuleDto } from './dto/alert.dto';
import { PaginationQueryDto } from '../common/dto/pagination.dto';
import { AlertSeverity, AlertStatus } from '@prisma/client';

@UseGuards(JwtAuthGuard)
@Controller('alerts')
export class AlertsController {
  constructor(private readonly alertsService: AlertsService) {}

  @Post()
  create(@Body() dto: CreateAlertDto) {
    return this.alertsService.create(dto);
  }

  @Get()
  findAll(
    @Query() query: PaginationQueryDto,
    @Query('severity') severity?: AlertSeverity,
    @Query('status') status?: AlertStatus,
    @Query('category') category?: string,
  ) {
    return this.alertsService.findAll({ ...query, severity, status, category });
  }

  @Get('metrics')
  getMetrics(@Query('farmId') farmId?: string) {
    return this.alertsService.getMetrics(farmId);
  }

  @Get('rules')
  getRules(@Query('farmId') farmId?: string) {
    return this.alertsService.getRules(farmId);
  }

  @Post('rules')
  createRule(@Body() dto: CreateAlertRuleDto) {
    return this.alertsService.createRule(dto);
  }

  @Get('export/csv')
  async exportCsv(@Query('farmId') farmId: string, @Res() res: Response) {
    const csvData = await this.alertsService.generateCsvReport(farmId);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=alerts_incident_log.csv');
    res.send(csvData);
  }

  @Patch(':id/resolve')
  resolve(@Param('id') id: string) {
    return this.alertsService.resolve(id);
  }

  @Delete(':id')
  dismiss(@Param('id') id: string) {
    return this.alertsService.dismiss(id);
  }
}
