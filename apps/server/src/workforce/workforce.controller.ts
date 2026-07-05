import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards } from '@nestjs/common';
import { WorkforceService } from './workforce.service';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('workforce')
export class WorkforceController {
  constructor(private readonly workforceService: WorkforceService) {}

  @Post()
  create(@Body() body: any) {
    return this.workforceService.create(body);
  }

  @Get()
  findAll(@Query('farmId') farmId: string) {
    return this.workforceService.findAll(farmId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.workforceService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body: any) {
    return this.workforceService.update(id, body);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.workforceService.remove(id);
  }
}
