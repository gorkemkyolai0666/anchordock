import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { OwnersService } from './owners.service';
import { CreateOwnerDto } from './dto/create-owner.dto';
import { UpdateOwnerDto } from './dto/update-owner.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('owners')
@UseGuards(JwtAuthGuard)
export class OwnersController {
  constructor(private readonly ownersService: OwnersService) {}

  @Get()
  findAll(@Request() req: { user: { marinaId: string } }) {
    return this.ownersService.findAll(req.user.marinaId);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Request() req: { user: { marinaId: string } }) {
    return this.ownersService.findOne(id, req.user.marinaId);
  }

  @Post()
  create(@Body() dto: CreateOwnerDto, @Request() req: { user: { marinaId: string } }) {
    return this.ownersService.create(dto, req.user.marinaId);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateOwnerDto, @Request() req: { user: { marinaId: string } }) {
    return this.ownersService.update(id, dto, req.user.marinaId);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req: { user: { marinaId: string } }) {
    return this.ownersService.remove(id, req.user.marinaId);
  }
}
