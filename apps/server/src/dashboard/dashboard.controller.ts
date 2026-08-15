import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('overview')
  getOverview(@Request() req: any) {
    return this.dashboardService.getOverview(req.user.id);
  }

  @Get('analytics')
  getAnalytics(@Request() req: any) {
    return this.dashboardService.getAnalytics(req.user.id);
  }
}
