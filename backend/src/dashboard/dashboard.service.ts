import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getStats(marinaId: string) {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const todayEnd = new Date(todayStart.getTime() + 86400000);
    const weekEnd = new Date(todayStart.getTime() + 7 * 86400000);
    const monthEnd = new Date(todayStart.getTime() + 30 * 86400000);

    const [
      totalOwners,
      totalBerths,
      availableBerths,
      occupiedBerths,
      totalVessels,
      activeContracts,
      expiringContracts,
      totalContracts,
      scheduledMaintenance,
      weekMaintenance,
      totalFuelLogs,
      monthFuelCost,
      recentOwners,
      upcomingMaintenance,
      recentFuelLogs,
    ] = await Promise.all([
      this.prisma.owner.count({ where: { marinaId } }),
      this.prisma.berth.count({ where: { marinaId } }),
      this.prisma.berth.count({ where: { marinaId, status: 'available' } }),
      this.prisma.berth.count({ where: { marinaId, status: 'occupied' } }),
      this.prisma.vessel.count({ where: { marinaId } }),
      this.prisma.mooringContract.count({ where: { marinaId, status: 'active' } }),
      this.prisma.mooringContract.count({
        where: { marinaId, status: { in: ['active', 'expiring'] }, endDate: { lte: monthEnd } },
      }),
      this.prisma.mooringContract.count({ where: { marinaId } }),
      this.prisma.maintenanceTask.count({
        where: { marinaId, status: { in: ['scheduled', 'in_progress'] } },
      }),
      this.prisma.maintenanceTask.count({
        where: { marinaId, scheduledAt: { gte: todayStart, lt: weekEnd } },
      }),
      this.prisma.fuelLog.count({ where: { marinaId } }),
      this.prisma.fuelLog.aggregate({
        where: { marinaId, deliveredAt: { gte: todayStart, lt: monthEnd } },
        _sum: { totalCost: true },
      }),
      this.prisma.owner.findMany({
        where: { marinaId },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
      this.prisma.maintenanceTask.findMany({
        where: {
          marinaId,
          scheduledAt: { gte: todayStart },
          status: { in: ['scheduled', 'in_progress'] },
        },
        include: { vessel: true },
        orderBy: { scheduledAt: 'asc' },
        take: 5,
      }),
      this.prisma.fuelLog.findMany({
        where: { marinaId },
        include: { vessel: true },
        orderBy: { deliveredAt: 'desc' },
        take: 5,
      }),
    ]);

    return {
      totalOwners,
      totalBerths,
      availableBerths,
      occupiedBerths,
      totalVessels,
      activeContracts,
      expiringContracts,
      totalContracts,
      scheduledMaintenance,
      weekMaintenance,
      totalFuelLogs,
      monthFuelCost: monthFuelCost._sum.totalCost ?? 0,
      recentOwners,
      upcomingMaintenance,
      recentFuelLogs,
    };
  }
}
