import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { BerthsService } from './berths.service';
import { CreateBerthDto } from './dto/create-berth.dto';
import { UpdateBerthDto } from './dto/update-berth.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('berths')
@UseGuards(JwtAuthGuard)
export class BerthsController {
  constructor(private readonly berthsService: BerthsService) {}

  @Get()
  findAll(@Request() req: { user: { marinaId: string } }) {
    return this.berthsService.findAll(req.user.marinaId);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Request() req: { user: { marinaId: string } }) {
    return this.berthsService.findOne(id, req.user.marinaId);
  }

  @Post()
  create(@Body() dto: CreateBerthDto, @Request() req: { user: { marinaId: string } }) {
    return this.berthsService.create(dto, req.user.marinaId);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateBerthDto, @Request() req: { user: { marinaId: string } }) {
    return this.berthsService.update(id, dto, req.user.marinaId);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req: { user: { marinaId: string } }) {
    return this.berthsService.remove(id, req.user.marinaId);
  }
}
