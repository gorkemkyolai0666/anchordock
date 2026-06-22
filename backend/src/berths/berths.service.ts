import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBerthDto } from './dto/create-berth.dto';
import { UpdateBerthDto } from './dto/update-berth.dto';

@Injectable()
export class BerthsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(marinaId: string) {
    return this.prisma.berth.findMany({
      where: { marinaId },
      orderBy: { code: 'asc' },
    });
  }

  async findOne(id: string, marinaId: string) {
    const berth = await this.prisma.berth.findFirst({
      where: { id, marinaId },
      include: { contracts: { orderBy: { startDate: 'desc' }, take: 5 } },
    });
    if (!berth) throw new NotFoundException('Rıhtım bulunamadı');
    return berth;
  }

  create(dto: CreateBerthDto, marinaId: string) {
    return this.prisma.berth.create({
      data: {
        code: dto.code,
        pier: dto.pier || '',
        lengthM: dto.lengthM ?? 0,
        widthM: dto.widthM ?? 0,
        maxDraftM: dto.maxDraftM ?? 0,
        type: dto.type || 'fixed',
        status: dto.status || 'available',
        monthlyRate: dto.monthlyRate ?? 0,
        powerAmps: dto.powerAmps ?? 0,
        waterSupply: dto.waterSupply ?? false,
        notes: dto.notes || '',
        marinaId,
      },
    });
  }

  async update(id: string, dto: UpdateBerthDto, marinaId: string) {
    const berth = await this.prisma.berth.findFirst({ where: { id, marinaId } });
    if (!berth) throw new NotFoundException('Rıhtım bulunamadı');
    return this.prisma.berth.update({ where: { id }, data: dto });
  }

  async remove(id: string, marinaId: string) {
    const berth = await this.prisma.berth.findFirst({ where: { id, marinaId } });
    if (!berth) throw new NotFoundException('Rıhtım bulunamadı');
    await this.prisma.mooringContract.deleteMany({ where: { berthId: id } });
    return this.prisma.berth.delete({ where: { id } });
  }
}
