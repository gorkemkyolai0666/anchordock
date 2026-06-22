import { Module } from '@nestjs/common';
import { MaintenanceTasksController } from './maintenance-tasks.controller';
import { MaintenanceTasksService } from './maintenance-tasks.service';

@Module({
  controllers: [MaintenanceTasksController],
  providers: [MaintenanceTasksService],
})
export class MaintenanceTasksModule {}
