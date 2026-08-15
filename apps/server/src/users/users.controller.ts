import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Req,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { UpdateProfileDto, UploadUserDocumentDto } from './dto/user-profile.dto';

@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('profile')
  getProfile(@Req() req: any) {
    const userId = req.user?.id || 'admin-id';
    return this.usersService.findById(userId);
  }

  @Patch('profile')
  updateProfile(@Req() req: any, @Body() dto: UpdateProfileDto) {
    const userId = req.user?.id || 'admin-id';
    return this.usersService.updateProfile(userId, dto);
  }

  @Get('documents')
  getDocuments(@Req() req: any) {
    const userId = req.user?.id || 'admin-id';
    return this.usersService.getDocuments(userId);
  }

  @Post('documents')
  addDocument(@Req() req: any, @Body() dto: UploadUserDocumentDto) {
    const userId = req.user?.id || 'admin-id';
    return this.usersService.addDocument(userId, dto);
  }

  @Get('sessions')
  getSessions(@Req() req: any) {
    const userId = req.user?.id || 'admin-id';
    return this.usersService.getSessions(userId);
  }

  @Delete('sessions/:id')
  revokeSession(@Param('id') id: string) {
    return this.usersService.revokeSession(id);
  }

  @Get()
  findAll() {
    return this.usersService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.usersService.findById(id);
  }
}
