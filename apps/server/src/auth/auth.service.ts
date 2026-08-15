import { Injectable } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { FarmsService } from '../farms/farms.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

import { Role } from '@prisma/client';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly farmsService: FarmsService,
    private readonly jwtService: JwtService,
  ) {}

  async validateUser(email: string, pass: string): Promise<any> {
    const user = await this.usersService.findByEmail(email);
    if (user && (await bcrypt.compare(pass, user.password))) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { password, ...result } = user;
      return result;
    }
    return null;
  }

  async login(user: any) {
    const farms = await this.farmsService.findAll(user.id);
    const primaryFarm = farms[0] || null;

    const payload = { 
      email: user.email, 
      sub: user.id, 
      role: user.role,
      farmId: primaryFarm?.id || null,
    };

    return {
      user: {
        ...user,
        farmId: primaryFarm?.id || null,
        farmName: primaryFarm?.name || null,
      },
      token: this.jwtService.sign(payload),
    };
  }

  async register(data: any) {
    const user = await this.usersService.create({
      ...data,
      role: data.role || Role.FARM_OWNER,
    });
    
    // Auto-create unique primary farm for newly registered user
    try {
      await this.farmsService.create(user.id, {
        name: `${user.name}'s Farmstead`,
        location: 'Rift Valley, Kenya',
        size: 50,
        description: 'Enterprise Agriculture Operations',
      });
    } catch (e) {
      console.warn('Auto farm creation on register skipped:', e);
    }

    return this.login(user);
  }
}
