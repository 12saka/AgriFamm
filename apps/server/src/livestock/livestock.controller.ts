import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards } from '@nestjs/common';
import { LivestockService } from './livestock.service';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('livestock')
export class LivestockController {
  constructor(private readonly livestockService: LivestockService) {}

  @Post()
  create(@Body() body: any) {
    return this.livestockService.create(body);
  }

  @Get()
  findAll(@Query('farmId') farmId: string) {
    return this.livestockService.findAll(farmId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.livestockService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body: any) {
    return this.livestockService.update(id, body);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.livestockService.remove(id);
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
