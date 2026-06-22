import { Controller, Get, Patch, Body, UseGuards, Request } from '@nestjs/common';
import { MarinaService } from './marina.service';
import { UpdateMarinaDto } from './dto/update-marina.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('marina')
@UseGuards(JwtAuthGuard)
export class MarinaController {
  constructor(private readonly marinaService: MarinaService) {}

  @Get()
  getProfile(@Request() req: { user: { marinaId: string } }) {
    return this.marinaService.getProfile(req.user.marinaId);
  }

  @Patch()
  updateProfile(@Request() req: { user: { marinaId: string } }, @Body() dto: UpdateMarinaDto) {
    return this.marinaService.updateProfile(req.user.marinaId, dto);
  }
}
