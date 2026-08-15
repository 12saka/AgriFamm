import { Injectable, CanActivate, ExecutionContext, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { Role } from '@prisma/client';

@Injectable()
export class FarmOwnershipGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('User authentication required for farm authorization');
    }

    // SUPER_ADMIN has global multi-tenant access
    if (user.role === Role.SUPER_ADMIN) {
      return true;
    }

    // Extract farmId from params, query, or body
    const farmId =
      request.params?.farmId ||
      request.query?.farmId ||
      request.body?.farmId;

    // If no farmId is specified in the request, allow to proceed (controller/service handles user-scoped default)
    if (!farmId) {
      return true;
    }

    // Check if the user is the owner of the farm or assigned workforce member
    const farm = await this.prisma.farm.findUnique({
      where: { id: farmId },
      select: { id: true, ownerId: true },
    });

    if (!farm) {
      throw new NotFoundException(`Farm with ID '${farmId}' not found`);
    }

    if (farm.ownerId === user.id) {
      return true;
    }

    // Check if user is registered in the workforce for this farm
    const isWorker = await this.prisma.workforce.findFirst({
      where: {
        farmId,
        email: user.email,
      },
    });

    if (isWorker) {
      return true;
    }

    throw new ForbiddenException('Access denied: You do not have permission to access or modify this enterprise farm');
  }
}
