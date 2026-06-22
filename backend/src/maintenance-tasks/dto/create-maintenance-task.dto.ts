import { IsString, IsOptional, IsEnum, IsDateString, IsNumber } from 'class-validator';
import { MaintenanceType, MaintenanceStatus } from '@prisma/client';

export class CreateMaintenanceTaskDto {
  @IsString()
  vesselId: string;

  @IsDateString()
  scheduledAt: string;

  @IsEnum(MaintenanceType)
  type: MaintenanceType;

  @IsOptional() @IsEnum(MaintenanceStatus) status?: MaintenanceStatus;
  @IsOptional() @IsString() technician?: string;
  @IsOptional() @IsNumber() cost?: number;
  @IsOptional() @IsString() notes?: string;
}
