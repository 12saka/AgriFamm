import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import { StorageService } from './storage.service';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { CreateStorageDto, UpdateStorageDto } from './dto/storage.dto';
import { CreateStorageMovementDto } from './dto/sub-operations.dto';
import { PaginationQueryDto } from '../common/dto/pagination.dto';

@UseGuards(JwtAuthGuard)
@Controller('storage')
export class StorageController {
  constructor(private readonly storageService: StorageService) {}

  @Post()
  create(@Body() dto: CreateStorageDto) {
    return this.storageService.create(dto);
  }

  @Get()
  findAll(@Query() query: PaginationQueryDto) {
    return this.storageService.findAll(query);
  }

  @Get('metrics')
  getMetrics(@Query('farmId') farmId?: string) {
    return this.storageService.getMetrics(farmId);
  }

  @Get('movements')
  getAllMovements(@Query('storageId') storageId?: string) {
    return this.storageService.getMovements(storageId);
  }

  @Get('telemetry-alerts')
  getTelemetryAlerts(@Query('storageId') storageId?: string) {
    return this.storageService.getTelemetryAlerts(storageId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.storageService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateStorageDto) {
    return this.storageService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.storageService.remove(id);
  }

  // --- Sub-operations ---

  @Post(':id/movements')
  addMovement(@Param('id') id: string, @Body() dto: CreateStorageMovementDto) {
    return this.storageService.addMovement(id, dto);
  }
}
