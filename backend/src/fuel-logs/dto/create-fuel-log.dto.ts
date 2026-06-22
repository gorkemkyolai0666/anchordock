import { IsString, IsOptional, IsEnum, IsDateString, IsNumber } from 'class-validator';
import { FuelType } from '@prisma/client';

export class CreateFuelLogDto {
  @IsString()
  vesselId: string;

  @IsDateString()
  deliveredAt: string;

  @IsEnum(FuelType)
  fuelType: FuelType;

  @IsOptional() @IsNumber() liters?: number;
  @IsOptional() @IsNumber() pricePerLiter?: number;
  @IsOptional() @IsNumber() totalCost?: number;
  @IsOptional() @IsString() pumpNumber?: string;
  @IsOptional() @IsString() notes?: string;
}
