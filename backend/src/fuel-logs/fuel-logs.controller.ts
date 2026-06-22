import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { FuelLogsService } from './fuel-logs.service';
import { CreateFuelLogDto } from './dto/create-fuel-log.dto';
import { UpdateFuelLogDto } from './dto/update-fuel-log.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('fuel-logs')
@UseGuards(JwtAuthGuard)
export class FuelLogsController {
  constructor(private readonly fuelLogsService: FuelLogsService) {}

  @Get()
  findAll(@Request() req: { user: { marinaId: string } }) {
    return this.fuelLogsService.findAll(req.user.marinaId);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Request() req: { user: { marinaId: string } }) {
    return this.fuelLogsService.findOne(id, req.user.marinaId);
  }

  @Post()
  create(@Body() dto: CreateFuelLogDto, @Request() req: { user: { marinaId: string } }) {
    return this.fuelLogsService.create(dto, req.user.marinaId);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateFuelLogDto, @Request() req: { user: { marinaId: string } }) {
    return this.fuelLogsService.update(id, dto, req.user.marinaId);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req: { user: { marinaId: string } }) {
    return this.fuelLogsService.remove(id, req.user.marinaId);
  }
}
