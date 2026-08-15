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
import { EquipmentService } from './equipment.service';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { CreateEquipmentDto, UpdateEquipmentDto } from './dto/equipment.dto';
import { CreateServiceLogDto, CreateFuelLogDto } from './dto/sub-operations.dto';
import { PaginationQueryDto } from '../common/dto/pagination.dto';

@UseGuards(JwtAuthGuard)
@Controller('equipment')
export class EquipmentController {
  constructor(private readonly equipmentService: EquipmentService) {}

  @Post()
  create(@Body() dto: CreateEquipmentDto) {
    return this.equipmentService.create(dto);
  }

  @Get()
  findAll(@Query() query: PaginationQueryDto) {
    return this.equipmentService.findAll(query);
  }

  @Get('metrics')
  getMetrics(@Query('farmId') farmId?: string) {
    return this.equipmentService.getMetrics(farmId);
  }

  @Get('export/pdf')
  async exportPdf(@Query('farmId') farmId: string, @Res() res: Response) {
    const pdfBuffer = await this.equipmentService.generatePdfReport(farmId);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=fleet_telemetry_report.pdf');
    res.send(pdfBuffer);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.equipmentService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateEquipmentDto) {
    return this.equipmentService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.equipmentService.remove(id);
  }

  // --- Sub-operations ---

  @Post(':id/services')
  addServiceLog(@Param('id') id: string, @Body() dto: CreateServiceLogDto) {
    return this.equipmentService.addServiceLog(id, dto);
  }

  @Get(':id/services')
  getServiceLogs(@Param('id') id: string) {
    return this.equipmentService.getServiceLogs(id);
  }

  @Post(':id/fuel-logs')
  addFuelLog(@Param('id') id: string, @Body() dto: CreateFuelLogDto) {
    return this.equipmentService.addFuelLog(id, dto);
  }

  @Get(':id/fuel-logs')
  getFuelLogs(@Param('id') id: string) {
    return this.equipmentService.getFuelLogs(id);
  }
}
