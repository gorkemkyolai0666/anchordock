import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateMarinaDto } from './dto/update-marina.dto';

@Injectable()
export class MarinaService {
  constructor(private readonly prisma: PrismaService) {}

  getProfile(marinaId: string) {
    return this.prisma.marina.findUnique({ where: { id: marinaId } });
  }

  updateProfile(marinaId: string, dto: UpdateMarinaDto) {
    return this.prisma.marina.update({ where: { id: marinaId }, data: dto });
  }
}
