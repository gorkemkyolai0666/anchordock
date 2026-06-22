import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOwnerDto } from './dto/create-owner.dto';
import { UpdateOwnerDto } from './dto/update-owner.dto';

@Injectable()
export class OwnersService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(marinaId: string) {
    return this.prisma.owner.findMany({
      where: { marinaId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, marinaId: string) {
    const owner = await this.prisma.owner.findFirst({
      where: { id, marinaId },
      include: {
        vessels: { orderBy: { createdAt: 'desc' } },
        contracts: { orderBy: { startDate: 'desc' }, take: 5 },
      },
    });
    if (!owner) throw new NotFoundException('Tekne sahibi bulunamadı');
    return owner;
  }

  create(dto: CreateOwnerDto, marinaId: string) {
    return this.prisma.owner.create({
      data: {
        fullName: dto.fullName,
        phone: dto.phone,
        email: dto.email || '',
        address: dto.address || '',
        taxId: dto.taxId || '',
        notes: dto.notes || '',
        marinaId,
      },
    });
  }

  async update(id: string, dto: UpdateOwnerDto, marinaId: string) {
    const owner = await this.prisma.owner.findFirst({ where: { id, marinaId } });
    if (!owner) throw new NotFoundException('Tekne sahibi bulunamadı');
    return this.prisma.owner.update({ where: { id }, data: dto });
  }

  async remove(id: string, marinaId: string) {
    const owner = await this.prisma.owner.findFirst({ where: { id, marinaId } });
    if (!owner) throw new NotFoundException('Tekne sahibi bulunamadı');
    const vessels = await this.prisma.vessel.findMany({ where: { ownerId: id } });
    for (const vessel of vessels) {
      await this.prisma.mooringContract.deleteMany({ where: { vesselId: vessel.id } });
      await this.prisma.maintenanceTask.deleteMany({ where: { vesselId: vessel.id } });
      await this.prisma.fuelLog.deleteMany({ where: { vesselId: vessel.id } });
    }
    await this.prisma.mooringContract.deleteMany({ where: { ownerId: id } });
    await this.prisma.vessel.deleteMany({ where: { ownerId: id } });
    return this.prisma.owner.delete({ where: { id } });
  }
}
