import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';

import { PrismaModule } from './common/prisma.module';
import { RedisModule } from './redis/redis.module';
import { CloudinaryModule } from './cloudinary/cloudinary.module';
import { EmailModule } from './email/email.module';
import { SmsModule } from './sms/sms.module';
import { FirebaseModule } from './firebase/firebase.module';

import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { FarmsModule } from './farms/farms.module';
import { FieldsModule } from './fields/fields.module';
import { CropsModule } from './crops/crops.module';
import { LivestockModule } from './livestock/livestock.module';
import { StorageModule } from './storage/storage.module';
import { InventoryModule } from './inventory/inventory.module';
import { FinanceModule } from './finance/finance.module';
import { EquipmentModule } from './equipment/equipment.module';
import { WorkforceModule } from './workforce/workforce.module';
import { ReportsModule } from './reports/reports.module';
import { WeatherModule } from './weather/weather.module';
import { NotificationsModule } from './notifications/notifications.module';
import { UploadsModule } from './uploads/uploads.module';

import { TasksModule } from './tasks/tasks.module';
import { AlertsModule } from './alerts/alerts.module';
import { MarketplaceModule } from './marketplace/marketplace.module';
import { PaymentsModule } from './payments/payments.module';
import { SettingsModule } from './settings/settings.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { CopilotModule } from './copilot/copilot.module';
import { HealthModule } from './health/health.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 120, // 120 requests per minute baseline per IP
      },
    ]),
    PrismaModule,
    RedisModule,
    CloudinaryModule,
    EmailModule,
    SmsModule,
    FirebaseModule,
    AuthModule,
    UsersModule,
    FarmsModule,
    FieldsModule,
    CropsModule,
    LivestockModule,
    StorageModule,
    InventoryModule,
    FinanceModule,
    EquipmentModule,
    WorkforceModule,
    ReportsModule,
    WeatherModule,
    NotificationsModule,
    UploadsModule,
    TasksModule,
    AlertsModule,
    MarketplaceModule,
    PaymentsModule,
    SettingsModule,
    DashboardModule,
    CopilotModule,
    HealthModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
