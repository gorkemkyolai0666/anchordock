import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { MooringContractsService } from './mooring-contracts.service';
import { CreateMooringContractDto } from './dto/create-mooring-contract.dto';
import { UpdateMooringContractDto } from './dto/update-mooring-contract.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('mooring-contracts')
@UseGuards(JwtAuthGuard)
export class MooringContractsController {
  constructor(private readonly mooringContractsService: MooringContractsService) {}

  @Get()
  findAll(@Request() req: { user: { marinaId: string } }) {
    return this.mooringContractsService.findAll(req.user.marinaId);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Request() req: { user: { marinaId: string } }) {
    return this.mooringContractsService.findOne(id, req.user.marinaId);
  }

  @Post()
  create(@Body() dto: CreateMooringContractDto, @Request() req: { user: { marinaId: string } }) {
    return this.mooringContractsService.create(dto, req.user.marinaId);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateMooringContractDto, @Request() req: { user: { marinaId: string } }) {
    return this.mooringContractsService.update(id, dto, req.user.marinaId);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req: { user: { marinaId: string } }) {
    return this.mooringContractsService.remove(id, req.user.marinaId);
  }
}
