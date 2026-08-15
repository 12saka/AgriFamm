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
  Req,
} from '@nestjs/common';
import { Response } from 'express';
import { TasksService } from './tasks.service';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { CreateTaskDto, UpdateTaskDto, AddTaskCommentDto, ToggleChecklistDto } from './dto/task.dto';
import { PaginationQueryDto } from '../common/dto/pagination.dto';
import { TaskCategory, TaskPriority, TaskStatus } from '@prisma/client';

@UseGuards(JwtAuthGuard)
@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  create(@Body() dto: CreateTaskDto) {
    return this.tasksService.create(dto);
  }

  @Get()
  findAll(
    @Query() query: PaginationQueryDto,
    @Query('category') category?: TaskCategory,
    @Query('priority') priority?: TaskPriority,
    @Query('status') status?: TaskStatus,
    @Query('assignedToId') assignedToId?: string,
  ) {
    return this.tasksService.findAll({ ...query, category, priority, status, assignedToId });
  }

  @Get('today')
  findToday(@Query('farmId') farmId?: string) {
    return this.tasksService.findToday(farmId);
  }

  @Get('metrics')
  getMetrics(@Query('farmId') farmId?: string) {
    return this.tasksService.getMetrics(farmId);
  }

  @Get('export/ical')
  async exportICal(@Query('farmId') farmId: string, @Res() res: Response) {
    const icalContent = await this.tasksService.generateICal(farmId);
    res.setHeader('Content-Type', 'text/calendar');
    res.setHeader('Content-Disposition', 'attachment; filename=agrifamm_tasks.ics');
    res.send(icalContent);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.tasksService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateTaskDto) {
    return this.tasksService.update(id, dto);
  }

  @Post(':id/complete')
  complete(@Param('id') id: string, @Req() req: any) {
    const userId = req.user?.id;
    return this.tasksService.complete(id, userId);
  }

  @Post(':id/comments')
  addComment(@Param('id') id: string, @Req() req: any, @Body() dto: AddTaskCommentDto) {
    const userId = req.user?.id || 'admin-id';
    return this.tasksService.addComment(id, userId, dto);
  }

  @Patch('checklist/:checklistId')
  toggleChecklist(@Param('checklistId') checklistId: string, @Body() dto: ToggleChecklistDto) {
    return this.tasksService.toggleChecklist(checklistId, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.tasksService.remove(id);
  }
}
