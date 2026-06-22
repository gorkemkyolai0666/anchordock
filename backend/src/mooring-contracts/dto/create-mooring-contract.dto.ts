import { IsString, IsOptional, IsEnum, IsDateString, IsNumber, IsBoolean } from 'class-validator';
import { ContractStatus } from '@prisma/client';

export class CreateMooringContractDto {
  @IsString()
  ownerId: string;

  @IsString()
  berthId: string;

  @IsOptional()
  @IsString()
  vesselId?: string;

  @IsDateString()
  startDate: string;

  @IsDateString()
  endDate: string;

  @IsOptional() @IsEnum(ContractStatus) status?: ContractStatus;
  @IsOptional() @IsNumber() monthlyFee?: number;
  @IsOptional() @IsNumber() depositPaid?: number;
  @IsOptional() @IsBoolean() autoRenew?: boolean;
  @IsOptional() @IsString() notes?: string;
}
