import { IsString, IsOptional, IsEnum, IsNumber, IsInt, IsBoolean } from 'class-validator';
import { BerthType, BerthStatus } from '@prisma/client';

export class CreateBerthDto {
  @IsString()
  code: string;

  @IsOptional() @IsString() pier?: string;
  @IsOptional() @IsNumber() lengthM?: number;
  @IsOptional() @IsNumber() widthM?: number;
  @IsOptional() @IsNumber() maxDraftM?: number;
  @IsOptional() @IsEnum(BerthType) type?: BerthType;
  @IsOptional() @IsEnum(BerthStatus) status?: BerthStatus;
  @IsOptional() @IsNumber() monthlyRate?: number;
  @IsOptional() @IsInt() powerAmps?: number;
  @IsOptional() @IsBoolean() waterSupply?: boolean;
  @IsOptional() @IsString() notes?: string;
}
