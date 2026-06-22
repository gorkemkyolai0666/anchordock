import { IsString, IsOptional, IsInt } from 'class-validator';

export class UpdateMarinaDto {
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsString() address?: string;
  @IsOptional() @IsString() city?: string;
  @IsOptional() @IsString() region?: string;
  @IsOptional() @IsString() phone?: string;
  @IsOptional() @IsString() email?: string;
  @IsOptional() @IsInt() berthCount?: number;
  @IsOptional() @IsString() season?: string;
}
