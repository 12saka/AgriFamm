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
import { CropsService } from './crops.service';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { CreateCropDto, UpdateCropDto } from './dto/crop.dto';
import { CreateCropInputDto, CreateScoutingLogDto, CreateHarvestLogDto } from './dto/sub-operations.dto';
import { PaginationQueryDto } from '../common/dto/pagination.dto';

@UseGuards(JwtAuthGuard)
@Controller('crops')
export class CropsController {
  constructor(private readonly cropsService: CropsService) {}

  @Post()
  create(@Body() dto: CreateCropDto) {
    return this.cropsService.create(dto);
  }

  @Get()
  findAll(@Query() query: PaginationQueryDto) {
    return this.cropsService.findAll(query);
  }

  @Get('metrics')
  getMetrics(@Query('farmId') farmId?: string) {
    return this.cropsService.getMetrics(farmId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.cropsService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateCropDto) {
    return this.cropsService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.cropsService.remove(id);
  }

  // --- Sub-operations ---

  @Post(':id/inputs')
  logInput(@Param('id') id: string, @Body() dto: CreateCropInputDto) {
    return this.cropsService.logInput(id, dto);
  }

  @Post(':id/scouting')
  logScouting(@Param('id') id: string, @Body() dto: CreateScoutingLogDto) {
    return this.cropsService.logScouting(id, dto);
  }

  @Post(':id/harvest')
  logHarvest(@Param('id') id: string, @Body() dto: CreateHarvestLogDto) {
    return this.cropsService.logHarvest(id, dto);
  }
}
