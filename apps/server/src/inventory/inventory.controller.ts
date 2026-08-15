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
import { InventoryService } from './inventory.service';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { CreateInventoryDto, UpdateInventoryDto } from './dto/inventory.dto';
import { CreateStockMovementDto, ReorderInventoryDto } from './dto/sub-operations.dto';
import { PaginationQueryDto } from '../common/dto/pagination.dto';

@UseGuards(JwtAuthGuard)
@Controller('inventory')
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Post()
  create(@Body() dto: CreateInventoryDto) {
    return this.inventoryService.create(dto);
  }

  @Get()
  findAll(@Query() query: PaginationQueryDto) {
    return this.inventoryService.findAll(query);
  }

  @Get('metrics')
  getMetrics(@Query('farmId') farmId?: string) {
    return this.inventoryService.getMetrics(farmId);
  }

  @Get('export/csv')
  async exportCsv(@Query('farmId') farmId: string, @Res() res: Response) {
    const csvData = await this.inventoryService.generateCsvReport(farmId);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=inventory_store_report.csv');
    res.send(csvData);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.inventoryService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateInventoryDto) {
    return this.inventoryService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.inventoryService.remove(id);
  }

  // --- Sub-operations ---

  @Post(':id/movements')
  addMovement(@Param('id') id: string, @Body() dto: CreateStockMovementDto) {
    return this.inventoryService.addMovement(id, dto);
  }

  @Get(':id/movements')
  getMovements(@Param('id') id: string) {
    return this.inventoryService.getMovements(id);
  }

  @Post(':id/reorder')
  reorder(@Param('id') id: string, @Body() dto: ReorderInventoryDto) {
    return this.inventoryService.reorder(id, dto);
  }
}
