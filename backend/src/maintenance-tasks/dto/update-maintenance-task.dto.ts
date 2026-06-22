import { PartialType } from '@nestjs/mapped-types';
import { CreateMaintenanceTaskDto } from './create-maintenance-task.dto';

export class UpdateMaintenanceTaskDto extends PartialType(CreateMaintenanceTaskDto) {}
