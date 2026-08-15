import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request } from '@nestjs/common';
import { FarmsService } from './farms.service';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('farms')
export class FarmsController {
  constructor(private readonly farmsService: FarmsService) {}

  @Post()
  create(@Request() req: any, @Body() body: any) {
    return this.farmsService.create(req.user.id, body);
  }

  @Post('onboard')
  onboard(@Request() req: any, @Body() body: any) {
    return this.farmsService.onboardFarm(req.user.id, body);
  }

  @Get()
  findAll(@Request() req: any) {
    return this.farmsService.findAll(req.user.id);
  }

  @Get(':id')
  findOne(@Request() req: any, @Param('id') id: string) {
    return this.farmsService.findOne(id, req.user.id);
  }

  @Patch(':id')
  update(@Request() req: any, @Param('id') id: string, @Body() body: any) {
    return this.farmsService.update(id, req.user.id, body);
  }

  @Delete(':id')
  remove(@Request() req: any, @Param('id') id: string) {
    return this.farmsService.remove(id, req.user.id);
  }
}
