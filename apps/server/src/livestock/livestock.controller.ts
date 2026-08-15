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
import { LivestockService } from './livestock.service';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { CreateLivestockDto, UpdateLivestockDto } from './dto/livestock.dto';
import { CreateTreatmentDto, CreateVaccinationDto, CreateVetVisitDto, CreateCalvingDto } from './dto/sub-operations.dto';
import { PaginationQueryDto } from '../common/dto/pagination.dto';

@UseGuards(JwtAuthGuard)
@Controller('livestock')
export class LivestockController {
  constructor(private readonly livestockService: LivestockService) {}

  @Post()
  create(@Body() dto: CreateLivestockDto) {
    return this.livestockService.create(dto);
  }

  @Get()
  findAll(@Query() query: PaginationQueryDto) {
    return this.livestockService.findAll(query);
  }

  @Get('metrics')
  getMetrics(@Query('farmId') farmId?: string) {
    return this.livestockService.getMetrics(farmId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.livestockService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateLivestockDto) {
    return this.livestockService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.livestockService.remove(id);
  }

  // --- Sub-operations ---

  @Post(':id/treatments')
  addTreatment(@Param('id') id: string, @Body() dto: CreateTreatmentDto) {
    return this.livestockService.addTreatment(id, dto);
  }

  @Get(':id/treatments')
  getTreatments(@Param('id') id: string) {
    return this.livestockService.getTreatments(id);
  }

  @Post(':id/vaccinations')
  addVaccination(@Param('id') id: string, @Body() dto: CreateVaccinationDto) {
    return this.livestockService.addVaccination(id, dto);
  }

  @Get(':id/vaccinations')
  getVaccinations(@Param('id') id: string) {
    return this.livestockService.getVaccinations(id);
  }

  @Post(':id/vet-visits')
  addVetVisit(@Param('id') id: string, @Body() dto: CreateVetVisitDto) {
    return this.livestockService.addVetVisit(id, dto);
  }

  @Post(':id/calving')
  addCalving(@Param('id') id: string, @Body() dto: CreateCalvingDto) {
    return this.livestockService.addCalving(id, dto);
  }

  @Get(':id/pedigree')
  getPedigree(@Param('id') id: string) {
    return this.livestockService.getPedigree(id);
  }

  @Get(':id/health')
  getHealth(@Param('id') id: string) {
    return this.livestockService.getHealth(id);
  }

  @Get(':id/breeding')
  getBreeding(@Param('id') id: string) {
    return this.livestockService.getBreeding(id);
  }

  @Get(':id/feed')
  getFeed(@Param('id') id: string) {
    return this.livestockService.getFeed(id);
  }
}
