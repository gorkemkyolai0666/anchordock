import { IsString, IsOptional, IsEnum, IsNumber } from 'class-validator';
import { VesselType, VesselStatus } from '@prisma/client';

export class CreateVesselDto {
  @IsString()
  name: string;

  @IsString()
  ownerId: string;

  @IsOptional() @IsString() registration?: string;
  @IsOptional() @IsEnum(VesselType) type?: VesselType;
  @IsOptional() @IsNumber() lengthM?: number;
  @IsOptional() @IsNumber() beamM?: number;
  @IsOptional() @IsNumber() draftM?: number;
  @IsOptional() @IsEnum(VesselStatus) status?: VesselStatus;
  @IsOptional() @IsString() flag?: string;
  @IsOptional() @IsString() notes?: string;
}
