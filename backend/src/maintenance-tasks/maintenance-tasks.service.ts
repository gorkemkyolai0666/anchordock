import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMaintenanceTaskDto } from './dto/create-maintenance-task.dto';
import { UpdateMaintenanceTaskDto } from './dto/update-maintenance-task.dto';

@Injectable()
export class MaintenanceTasksService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(marinaId: string) {
    return this.prisma.maintenanceTask.findMany({
      where: { marinaId },
      include: { vessel: true },
      orderBy: { scheduledAt: 'asc' },
    });
  }

  async findOne(id: string, marinaId: string) {
    const task = await this.prisma.maintenanceTask.findFirst({
      where: { id, marinaId },
      include: { vessel: true },
    });
    if (!task) throw new NotFoundException('Bakım görevi bulunamadı');
    return task;
  }

  async create(dto: CreateMaintenanceTaskDto, marinaId: string) {
    const vessel = await this.prisma.vessel.findFirst({ where: { id: dto.vesselId, marinaId } });
    if (!vessel) throw new BadRequestException('Geçersiz tekne');

    return this.prisma.maintenanceTask.create({
      data: {
        vesselId: dto.vesselId,
        scheduledAt: new Date(dto.scheduledAt),
        type: dto.type,
        status: dto.status || 'scheduled',
        technician: dto.technician || '',
        cost: dto.cost ?? 0,
        notes: dto.notes || '',
        marinaId,
      },
      include: { vessel: true },
    });
  }

  async update(id: string, dto: UpdateMaintenanceTaskDto, marinaId: string) {
    const task = await this.prisma.maintenanceTask.findFirst({ where: { id, marinaId } });
    if (!task) throw new NotFoundException('Bakım görevi bulunamadı');
    const data: Record<string, unknown> = { ...dto };
    if (dto.scheduledAt) data.scheduledAt = new Date(dto.scheduledAt);
    return this.prisma.maintenanceTask.update({
      where: { id },
      data,
      include: { vessel: true },
    });
  }

  async remove(id: string, marinaId: string) {
    const task = await this.prisma.maintenanceTask.findFirst({ where: { id, marinaId } });
    if (!task) throw new NotFoundException('Bakım görevi bulunamadı');
    return this.prisma.maintenanceTask.delete({ where: { id } });
  }
}
