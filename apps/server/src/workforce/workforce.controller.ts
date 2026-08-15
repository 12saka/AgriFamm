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
import { WorkforceService } from './workforce.service';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { CreateWorkforceDto, UpdateWorkforceDto } from './dto/workforce.dto';
import { PaginationQueryDto } from '../common/dto/pagination.dto';

@UseGuards(JwtAuthGuard)
@Controller('workforce')
export class WorkforceController {
  constructor(private readonly workforceService: WorkforceService) {}

  @Post()
  create(@Body() dto: CreateWorkforceDto) {
    return this.workforceService.create(dto);
  }

  @Get()
  findAll(@Query() query: PaginationQueryDto) {
    return this.workforceService.findAll(query);
  }

  @Get('payroll')
  getPayroll(@Query('farmId') farmId?: string) {
    return this.workforceService.getPayroll(farmId);
  }

  @Get('export/pdf')
  async exportPdf(@Query('farmId') farmId: string, @Res() res: Response) {
    const pdfBuffer = await this.workforceService.generatePayrollPdf(farmId);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=workforce_payroll_report.pdf');
    res.send(pdfBuffer);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.workforceService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateWorkforceDto) {
    return this.workforceService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.workforceService.remove(id);
  }

  // --- Sub-operations ---

  @Post(':id/dispatch-task')
  dispatchTask(
    @Param('id') id: string,
    @Body('taskTitle') taskTitle: string,
    @Body('dueDate') dueDate: string,
  ) {
    return this.workforceService.dispatchTask(id, taskTitle, dueDate);
  }

  @Post(':id/pay')
  payWorker(@Param('id') id: string, @Body('amount') amount: number) {
    return this.workforceService.payWorker(id, amount);
  }
}
