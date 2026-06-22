import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { MaintenanceTasksService } from './maintenance-tasks.service';
import { CreateMaintenanceTaskDto } from './dto/create-maintenance-task.dto';
import { UpdateMaintenanceTaskDto } from './dto/update-maintenance-task.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('maintenance-tasks')
@UseGuards(JwtAuthGuard)
export class MaintenanceTasksController {
  constructor(private readonly maintenanceTasksService: MaintenanceTasksService) {}

  @Get()
  findAll(@Request() req: { user: { marinaId: string } }) {
    return this.maintenanceTasksService.findAll(req.user.marinaId);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Request() req: { user: { marinaId: string } }) {
    return this.maintenanceTasksService.findOne(id, req.user.marinaId);
  }

  @Post()
  create(@Body() dto: CreateMaintenanceTaskDto, @Request() req: { user: { marinaId: string } }) {
    return this.maintenanceTasksService.create(dto, req.user.marinaId);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateMaintenanceTaskDto, @Request() req: { user: { marinaId: string } }) {
    return this.maintenanceTasksService.update(id, dto, req.user.marinaId);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req: { user: { marinaId: string } }) {
    return this.maintenanceTasksService.remove(id, req.user.marinaId);
  }
}
