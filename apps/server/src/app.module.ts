import { Module } from '@nestjs/common';
import { PrismaModule } from './common/prisma.module';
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

@Module({
  imports: [
    PrismaModule,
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
  ],
})
export class AppModule {}
