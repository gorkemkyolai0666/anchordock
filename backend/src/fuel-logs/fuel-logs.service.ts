import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateFuelLogDto } from './dto/create-fuel-log.dto';
import { UpdateFuelLogDto } from './dto/update-fuel-log.dto';

@Injectable()
export class FuelLogsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(marinaId: string) {
    return this.prisma.fuelLog.findMany({
      where: { marinaId },
      include: { vessel: true },
      orderBy: { deliveredAt: 'desc' },
    });
  }

  async findOne(id: string, marinaId: string) {
    const log = await this.prisma.fuelLog.findFirst({
      where: { id, marinaId },
      include: { vessel: true },
    });
    if (!log) throw new NotFoundException('Yakıt kaydı bulunamadı');
    return log;
  }

  async create(dto: CreateFuelLogDto, marinaId: string) {
    const vessel = await this.prisma.vessel.findFirst({ where: { id: dto.vesselId, marinaId } });
    if (!vessel) throw new BadRequestException('Geçersiz tekne');

    const liters = dto.liters ?? 0;
    const pricePerLiter = dto.pricePerLiter ?? 0;
    const totalCost = dto.totalCost ?? liters * pricePerLiter;

    return this.prisma.fuelLog.create({
      data: {
        vesselId: dto.vesselId,
        deliveredAt: new Date(dto.deliveredAt),
        fuelType: dto.fuelType,
        liters,
        pricePerLiter,
        totalCost,
        pumpNumber: dto.pumpNumber || '',
        notes: dto.notes || '',
        marinaId,
      },
      include: { vessel: true },
    });
  }

  async update(id: string, dto: UpdateFuelLogDto, marinaId: string) {
    const log = await this.prisma.fuelLog.findFirst({ where: { id, marinaId } });
    if (!log) throw new NotFoundException('Yakıt kaydı bulunamadı');
    const data: Record<string, unknown> = { ...dto };
    if (dto.deliveredAt) data.deliveredAt = new Date(dto.deliveredAt);
    return this.prisma.fuelLog.update({
      where: { id },
      data,
      include: { vessel: true },
    });
  }

  async remove(id: string, marinaId: string) {
    const log = await this.prisma.fuelLog.findFirst({ where: { id, marinaId } });
    if (!log) throw new NotFoundException('Yakıt kaydı bulunamadı');
    return this.prisma.fuelLog.delete({ where: { id } });
  }
}
