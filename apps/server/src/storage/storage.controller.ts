import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards } from '@nestjs/common';
import { StorageService } from './storage.service';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('storage')
export class StorageController {
  constructor(private readonly storageService: StorageService) {}

  @Post()
  create(@Body() body: any) {
    return this.storageService.create(body);
  }

  @Get()
  findAll(@Query('farmId') farmId: string) {
    return this.storageService.findAll(farmId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.storageService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body: any) {
    return this.storageService.update(id, body);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.storageService.remove(id);
  }
}
