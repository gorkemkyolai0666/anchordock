import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { VesselsService } from './vessels.service';
import { CreateVesselDto } from './dto/create-vessel.dto';
import { UpdateVesselDto } from './dto/update-vessel.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('vessels')
@UseGuards(JwtAuthGuard)
export class VesselsController {
  constructor(private readonly vesselsService: VesselsService) {}

  @Get()
  findAll(@Request() req: { user: { marinaId: string } }) {
    return this.vesselsService.findAll(req.user.marinaId);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Request() req: { user: { marinaId: string } }) {
    return this.vesselsService.findOne(id, req.user.marinaId);
  }

  @Post()
  create(@Body() dto: CreateVesselDto, @Request() req: { user: { marinaId: string } }) {
    return this.vesselsService.create(dto, req.user.marinaId);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateVesselDto, @Request() req: { user: { marinaId: string } }) {
    return this.vesselsService.update(id, dto, req.user.marinaId);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req: { user: { marinaId: string } }) {
    return this.vesselsService.remove(id, req.user.marinaId);
  }
}
