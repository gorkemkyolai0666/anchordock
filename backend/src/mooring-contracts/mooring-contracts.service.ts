import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMooringContractDto } from './dto/create-mooring-contract.dto';
import { UpdateMooringContractDto } from './dto/update-mooring-contract.dto';

@Injectable()
export class MooringContractsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(marinaId: string) {
    return this.prisma.mooringContract.findMany({
      where: { marinaId },
      include: { owner: true, berth: true, vessel: true },
      orderBy: { startDate: 'desc' },
    });
  }

  async findOne(id: string, marinaId: string) {
    const contract = await this.prisma.mooringContract.findFirst({
      where: { id, marinaId },
      include: { owner: true, berth: true, vessel: true },
    });
    if (!contract) throw new NotFoundException('Bağlama sözleşmesi bulunamadı');
    return contract;
  }

  async create(dto: CreateMooringContractDto, marinaId: string) {
    const owner = await this.prisma.owner.findFirst({ where: { id: dto.ownerId, marinaId } });
    if (!owner) throw new BadRequestException('Geçersiz tekne sahibi');
    const berth = await this.prisma.berth.findFirst({ where: { id: dto.berthId, marinaId } });
    if (!berth) throw new BadRequestException('Geçersiz rıhtım');
    if (dto.vesselId) {
      const vessel = await this.prisma.vessel.findFirst({ where: { id: dto.vesselId, marinaId } });
      if (!vessel) throw new BadRequestException('Geçersiz tekne');
    }

    return this.prisma.mooringContract.create({
      data: {
        ownerId: dto.ownerId,
        berthId: dto.berthId,
        vesselId: dto.vesselId || null,
        startDate: new Date(dto.startDate),
        endDate: new Date(dto.endDate),
        status: dto.status || 'active',
        monthlyFee: dto.monthlyFee ?? 0,
        depositPaid: dto.depositPaid ?? 0,
        autoRenew: dto.autoRenew ?? true,
        notes: dto.notes || '',
        marinaId,
      },
      include: { owner: true, berth: true, vessel: true },
    });
  }

  async update(id: string, dto: UpdateMooringContractDto, marinaId: string) {
    const contract = await this.prisma.mooringContract.findFirst({ where: { id, marinaId } });
    if (!contract) throw new NotFoundException('Bağlama sözleşmesi bulunamadı');
    const data: Record<string, unknown> = { ...dto };
    if (dto.startDate) data.startDate = new Date(dto.startDate);
    if (dto.endDate) data.endDate = new Date(dto.endDate);
    return this.prisma.mooringContract.update({
      where: { id },
      data,
      include: { owner: true, berth: true, vessel: true },
    });
  }

  async remove(id: string, marinaId: string) {
    const contract = await this.prisma.mooringContract.findFirst({ where: { id, marinaId } });
    if (!contract) throw new NotFoundException('Bağlama sözleşmesi bulunamadı');
    return this.prisma.mooringContract.delete({ where: { id } });
  }
}
