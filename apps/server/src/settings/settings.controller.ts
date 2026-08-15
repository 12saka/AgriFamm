import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Query,
  UseGuards,
  Req,
} from '@nestjs/common';
import { SettingsService } from './settings.service';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import {
  UpdateFarmSettingsDto,
  InviteTeamMemberDto,
  UpdateSecurityPolicyDto,
  UpdateRegionalPreferencesDto,
} from './dto/settings.dto';

@UseGuards(JwtAuthGuard)
@Controller('settings')
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get('farm/:farmId')
  getFarmSettings(@Param('farmId') farmId: string) {
    return this.settingsService.getFarmSettings(farmId);
  }

  @Patch('farm/:farmId')
  updateFarmSettings(@Param('farmId') farmId: string, @Body() dto: UpdateFarmSettingsDto) {
    return this.settingsService.updateFarmSettings(farmId, dto);
  }

  @Get('users')
  getTeamMembers(@Query('farmId') farmId: string) {
    return this.settingsService.getTeamMembers(farmId);
  }

  @Post('users/invite')
  inviteTeamMember(@Query('farmId') farmId: string, @Body() dto: InviteTeamMemberDto) {
    return this.settingsService.inviteTeamMember(farmId, dto);
  }

  @Patch('security')
  updateSecurityPolicy(@Req() req: any, @Body() dto: UpdateSecurityPolicyDto) {
    const userId = req.user?.id || 'admin-id';
    return this.settingsService.updateSecurityPolicy(userId, dto);
  }

  @Get('integrations')
  getIntegrations() {
    return this.settingsService.getIntegrations();
  }

  @Get('preferences')
  getPreferences(@Req() req: any) {
    const userId = req.user?.id || 'admin-id';
    return this.settingsService.getPreferences(userId);
  }

  @Patch('preferences')
  updatePreferences(@Req() req: any, @Body() dto: UpdateRegionalPreferencesDto) {
    const userId = req.user?.id || 'admin-id';
    return this.settingsService.updatePreferences(userId, dto);
  }

  @Post('backups/snapshot')
  triggerBackupSnapshot() {
    return this.settingsService.triggerBackupSnapshot();
  }
}
