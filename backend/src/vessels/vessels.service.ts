import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateVesselDto } from './dto/create-vessel.dto';
import { UpdateVesselDto } from './dto/update-vessel.dto';

@Injectable()
export class VesselsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(marinaId: string) {
    return this.prisma.vessel.findMany({
      where: { marinaId },
      include: { owner: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, marinaId: string) {
    const vessel = await this.prisma.vessel.findFirst({
      where: { id, marinaId },
      include: {
        owner: true,
        contracts: { orderBy: { startDate: 'desc' }, take: 5 },
        maintenance: { orderBy: { scheduledAt: 'desc' }, take: 5 },
        fuelLogs: { orderBy: { deliveredAt: 'desc' }, take: 5 },
      },
    });
    if (!vessel) throw new NotFoundException('Tekne bulunamadı');
    return vessel;
  }

  async create(dto: CreateVesselDto, marinaId: string) {
    const owner = await this.prisma.owner.findFirst({ where: { id: dto.ownerId, marinaId } });
    if (!owner) throw new BadRequestException('Geçersiz tekne sahibi');

    return this.prisma.vessel.create({
      data: {
        name: dto.name,
        ownerId: dto.ownerId,
        registration: dto.registration || '',
        type: dto.type || 'motor_yacht',
        lengthM: dto.lengthM ?? 0,
        beamM: dto.beamM ?? 0,
        draftM: dto.draftM ?? 0,
        status: dto.status || 'moored',
        flag: dto.flag || 'TR',
        notes: dto.notes || '',
        marinaId,
      },
      include: { owner: true },
    });
  }

  async update(id: string, dto: UpdateVesselDto, marinaId: string) {
    const vessel = await this.prisma.vessel.findFirst({ where: { id, marinaId } });
    if (!vessel) throw new NotFoundException('Tekne bulunamadı');
    if (dto.ownerId) {
      const owner = await this.prisma.owner.findFirst({ where: { id: dto.ownerId, marinaId } });
      if (!owner) throw new BadRequestException('Geçersiz tekne sahibi');
    }
    return this.prisma.vessel.update({
      where: { id },
      data: dto,
      include: { owner: true },
    });
  }

  async remove(id: string, marinaId: string) {
    const vessel = await this.prisma.vessel.findFirst({ where: { id, marinaId } });
    if (!vessel) throw new NotFoundException('Tekne bulunamadı');
    await this.prisma.mooringContract.deleteMany({ where: { vesselId: id } });
    await this.prisma.maintenanceTask.deleteMany({ where: { vesselId: id } });
    await this.prisma.fuelLog.deleteMany({ where: { vesselId: id } });
    return this.prisma.vessel.delete({ where: { id } });
  }
}
