import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { HealthModule } from './health/health.module';
import { MarinaModule } from './marina/marina.module';
import { OwnersModule } from './owners/owners.module';
import { BerthsModule } from './berths/berths.module';
import { VesselsModule } from './vessels/vessels.module';
import { MooringContractsModule } from './mooring-contracts/mooring-contracts.module';
import { MaintenanceTasksModule } from './maintenance-tasks/maintenance-tasks.module';
import { FuelLogsModule } from './fuel-logs/fuel-logs.module';
import { DashboardModule } from './dashboard/dashboard.module';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    HealthModule,
    MarinaModule,
    OwnersModule,
    BerthsModule,
    VesselsModule,
    MooringContractsModule,
    MaintenanceTasksModule,
    FuelLogsModule,
    DashboardModule,
  ],
})
export class AppModule {}
