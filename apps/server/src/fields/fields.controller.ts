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
import { FieldsService } from './fields.service';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { CreateFieldDto, UpdateFieldDto } from './dto/field.dto';
import { CreateSoilTestDto } from './dto/sub-operations.dto';
import { PaginationQueryDto } from '../common/dto/pagination.dto';

@UseGuards(JwtAuthGuard)
@Controller('fields')
export class FieldsController {
  constructor(private readonly fieldsService: FieldsService) {}

  @Post()
  create(@Body() dto: CreateFieldDto) {
    return this.fieldsService.create(dto);
  }

  @Get()
  findAll(@Query() query: PaginationQueryDto) {
    return this.fieldsService.findAll(query);
  }

  @Get('metrics')
  getMetrics(@Query('farmId') farmId?: string) {
    return this.fieldsService.getMetrics(farmId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.fieldsService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateFieldDto) {
    return this.fieldsService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.fieldsService.remove(id);
  }

  // --- Sub-operations ---

  @Post(':id/soil-tests')
  addSoilTest(@Param('id') id: string, @Body() dto: CreateSoilTestDto) {
    return this.fieldsService.addSoilTest(id, dto);
  }

  @Get(':id/soil-tests')
  getSoilTests(@Param('id') id: string) {
    return this.fieldsService.getSoilTests(id);
  }
}
