import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { SmsService } from '../sms/sms.service';
import { TaskCategory, TaskPriority, TaskStatus } from '@prisma/client';
import { CreateTaskDto, UpdateTaskDto, AddTaskCommentDto, ToggleChecklistDto } from './dto/task.dto';
import { PaginationQueryDto } from '../common/dto/pagination.dto';
import ical from 'ical-generator';

@Injectable()
export class TasksService {
  constructor(
    private prisma: PrismaService,
    private smsService: SmsService,
  ) {}

  async create(dto: CreateTaskDto) {
    const task = await this.prisma.task.create({
      data: {
        title: dto.title,
        category: dto.category || TaskCategory.CROPS,
        priority: dto.priority || TaskPriority.MEDIUM,
        status: dto.status || TaskStatus.SCHEDULED,
        assignedToId: dto.assignedToId,
        fieldSector: dto.fieldSector,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
        recurring: dto.recurring || false,
        notes: dto.notes,
        farmId: dto.farmId,
        checklists: dto.checklistItems
          ? {
              create: dto.checklistItems.map((item) => ({ label: item, completed: false })),
            }
          : undefined,
      },
      include: { assignedTo: true, checklists: true },
    });

    // Send SMS notification if assigned to worker
    if (task.assignedTo && task.assignedTo.phone) {
      const dueStr = task.dueDate ? task.dueDate.toISOString().split('T')[0] : 'N/A';
      await this.smsService.sendTaskDispatch(task.assignedTo.phone, task.title, dueStr);
    }

    return task;
  }

  async findAll(query: PaginationQueryDto & { category?: TaskCategory; priority?: TaskPriority; status?: TaskStatus; assignedToId?: string }) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 20;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (query.farmId) where.farmId = query.farmId;
    if (query.category) where.category = query.category;
    if (query.priority) where.priority = query.priority;
    if (query.status) where.status = query.status;
    if (query.assignedToId) where.assignedToId = query.assignedToId;

    if (query.search) {
      where.OR = [
        { title: { contains: query.search, mode: 'insensitive' } },
        { fieldSector: { contains: query.search, mode: 'insensitive' } },
        { notes: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.task.findMany({
        where,
        skip,
        take: limit,
        include: { assignedTo: true, checklists: true, comments: true },
        orderBy: { [query.sortBy || 'createdAt']: query.sortOrder || 'desc' },
      }),
      this.prisma.task.count({ where }),
    ]);

    return {
      data,
      meta: { page, limit, total },
    };
  }

  async findToday(farmId?: string) {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const where: any = {
      dueDate: { gte: todayStart, lte: todayEnd },
    };
    if (farmId) where.farmId = farmId;

    return this.prisma.task.findMany({
      where,
      include: { assignedTo: true, checklists: true },
    });
  }

  async findOne(id: string) {
    const task = await this.prisma.task.findUnique({
      where: { id },
      include: {
        assignedTo: true,
        checklists: true,
        comments: { include: { author: true }, orderBy: { createdAt: 'desc' } },
        history: { include: { user: true }, orderBy: { createdAt: 'desc' } },
      },
    });
    if (!task) {
      throw new NotFoundException('Task not found');
    }
    return task;
  }

  async update(id: string, dto: UpdateTaskDto) {
    await this.findOne(id);
    return this.prisma.task.update({
      where: { id },
      data: {
        title: dto.title,
        category: dto.category,
        priority: dto.priority,
        status: dto.status,
        assignedToId: dto.assignedToId,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
        notes: dto.notes,
      },
      include: { assignedTo: true, checklists: true },
    });
  }

  async complete(id: string, userId?: string) {
    await this.findOne(id);

    const updated = await this.prisma.task.update({
      where: { id },
      data: { status: TaskStatus.COMPLETED },
    });

    if (userId) {
      await this.prisma.taskHistory.create({
        data: {
          taskId: id,
          userId,
          action: 'Marked task as COMPLETED',
        },
      });
    }

    return updated;
  }

  async addComment(id: string, userId: string, dto: AddTaskCommentDto) {
    await this.findOne(id);
    return this.prisma.taskComment.create({
      data: {
        taskId: id,
        authorId: userId,
        content: dto.content,
      },
      include: { author: true },
    });
  }

  async toggleChecklist(checklistId: string, dto: ToggleChecklistDto) {
    return this.prisma.taskChecklist.update({
      where: { id: checklistId },
      data: { completed: dto.completed },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.task.delete({ where: { id } });
  }

  async getMetrics(farmId?: string) {
    const where = farmId ? { farmId } : {};
    const now = new Date();

    const [total, backlog, inProgress, underReview, completed, overdue] = await Promise.all([
      this.prisma.task.count({ where }),
      this.prisma.task.count({ where: { ...where, status: TaskStatus.BACKLOG } }),
      this.prisma.task.count({ where: { ...where, status: TaskStatus.IN_PROGRESS } }),
      this.prisma.task.count({ where: { ...where, status: TaskStatus.UNDER_REVIEW } }),
      this.prisma.task.count({ where: { ...where, status: TaskStatus.COMPLETED } }),
      this.prisma.task.count({
        where: {
          ...where,
          status: { not: TaskStatus.COMPLETED },
          dueDate: { lt: now },
        },
      }),
    ]);

    return {
      totalTasks: total,
      backlogCount: backlog,
      inProgressCount: inProgress,
      underReviewCount: underReview,
      completedCount: completed,
      overdueCount: overdue,
    };
  }

  async generateICal(farmId?: string): Promise<string> {
    const where = farmId ? { farmId } : {};
    const tasks = await this.prisma.task.findMany({ where });

    const calendar = ical({ name: 'AgriFamm Operational Tasks Calendar' });

    tasks.forEach((t) => {
      if (t.dueDate) {
        calendar.createEvent({
          start: t.dueDate,
          end: new Date(t.dueDate.getTime() + 2 * 3600 * 1000), // 2 hours duration
          summary: t.title,
          description: t.notes || `Category: ${t.category} | Priority: ${t.priority}`,
          location: t.fieldSector || 'Farm Plot',
        });
      }
    });

    return calendar.toString();
  }
}
