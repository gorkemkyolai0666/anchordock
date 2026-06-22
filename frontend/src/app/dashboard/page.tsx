'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Anchor, Ship, Users, FileText, Wrench, TrendingUp } from 'lucide-react';
import { NauticalNav } from '@/components/nautical-nav';
import { LoadingSpinner, ErrorState, AuthLoadingScreen } from '@/components/states';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';
import {
  formatCurrency,
  formatDate,
  formatPercent,
  formatContractStatus,
  formatMaintenanceType,
  formatMaintenanceStatus,
  formatBerthStatus,
} from '@/lib/utils';

interface DashboardStats {
  totalBerths: number;
  occupiedBerths: number;
  availableBerths: number;
  occupancyRate: number;
  totalVessels: number;
  totalOwners: number;
  activeContracts: number;
  expiringContracts: number;
  pendingMaintenance: number;
  monthlyRevenue: number;
  recentContracts?: Array<{
    id: string;
    status: string;
    monthlyFee: number;
    startDate: string;
    endDate: string;
    owner?: { fullName: string };
    berth?: { code: string };
    vessel?: { name: string };
  }>;
  recentMaintenance?: Array<{
    id: string;
    type: string;
    status: string;
    scheduledAt: string;
    vessel?: { name: string };
  }>;
  recentFuelLogs?: Array<{
    id: string;
    liters: number;
    totalCost: number;
    deliveredAt: string;
    vessel?: { name: string };
  }>;
}

function StatCard({
  title,
  value,
  description,
  icon,
}: {
  title: string;
  value: string | number;
  description: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="stat-card">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{title}</p>
          <p className="mt-2 font-display text-3xl font-bold">{value}</p>
          <p className="mt-1 text-xs text-muted-foreground">{description}</p>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brass/10 text-brass">
          {icon}
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) router.push('/login');
  }, [user, authLoading, router]);

  const loadStats = () => {
    setLoading(true);
    setError(false);
    api.dashboard
      .stats()
      .then((data) => setStats(data as DashboardStats))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (user) loadStats();
  }, [user]);

  if (authLoading || !user) return <AuthLoadingScreen />;

  return (
    <NauticalNav>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-3xl font-bold">Marina Paneli</h1>
          <p className="text-muted-foreground">
            Hoş geldiniz, {user.firstName}. Marina operasyonlarınızın özeti aşağıdadır.
          </p>
        </div>

        {loading && <LoadingSpinner />}
        {error && <ErrorState onRetry={loadStats} />}
        {stats && !loading && (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                title="Doluluk Oranı"
                value={formatPercent(stats.occupancyRate ?? 0)}
                description={`${stats.occupiedBerths}/${stats.totalBerths} bağlama yeri dolu`}
                icon={<Anchor className="h-5 w-5" />}
              />
              <StatCard
                title="Aylık Gelir"
                value={formatCurrency(stats.monthlyRevenue ?? 0)}
                description={`${stats.availableBerths} müsait yer`}
                icon={<TrendingUp className="h-5 w-5" />}
              />
              <StatCard
                title="Aktif Sözleşmeler"
                value={stats.activeContracts ?? 0}
                description={`${stats.expiringContracts ?? 0} sözleşme sona eriyor`}
                icon={<FileText className="h-5 w-5" />}
              />
              <StatCard
                title="Bekleyen Bakım"
                value={stats.pendingMaintenance ?? 0}
                description={`${stats.totalVessels ?? 0} kayıtlı tekne`}
                icon={<Wrench className="h-5 w-5" />}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="stat-card flex items-center gap-4">
                <Users className="h-8 w-8 text-seafoam" />
                <div>
                  <p className="text-2xl font-bold">{stats.totalOwners ?? 0}</p>
                  <p className="text-sm text-muted-foreground">Tekne Sahibi</p>
                </div>
              </div>
              <div className="stat-card flex items-center gap-4">
                <Ship className="h-8 w-8 text-seafoam" />
                <div>
                  <p className="text-2xl font-bold">{stats.totalVessels ?? 0}</p>
                  <p className="text-sm text-muted-foreground">Kayıtlı Tekne</p>
                </div>
              </div>
              <div className="stat-card flex items-center gap-4">
                <Anchor className="h-8 w-8 text-brass" />
                <div>
                  <p className="text-2xl font-bold">{stats.totalBerths ?? 0}</p>
                  <p className="text-sm text-muted-foreground">Bağlama Yeri</p>
                </div>
              </div>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <FileText className="h-4 w-4 text-brass" />
                    Son Sözleşmeler
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {!stats.recentContracts?.length ? (
                    <p className="text-sm text-muted-foreground">Henüz sözleşme kaydı yok.</p>
                  ) : (
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Sahip / Tekne</th>
                          <th>Yer</th>
                          <th>Ücret</th>
                          <th>Durum</th>
                        </tr>
                      </thead>
                      <tbody>
                        {stats.recentContracts.map((c) => (
                          <tr key={c.id}>
                            <td>
                              <div className="font-medium">{c.owner?.fullName}</div>
                              <div className="text-xs text-muted-foreground">{c.vessel?.name}</div>
                            </td>
                            <td>{c.berth?.code}</td>
                            <td>{formatCurrency(c.monthlyFee)}</td>
                            <td>
                              <Badge variant="success">{formatContractStatus(c.status)}</Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Wrench className="h-4 w-4 text-coral" />
                    Yaklaşan Bakımlar
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {!stats.recentMaintenance?.length ? (
                    <p className="text-sm text-muted-foreground">Planlanmış bakım yok.</p>
                  ) : (
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Tekne</th>
                          <th>İşlem</th>
                          <th>Tarih</th>
                          <th>Durum</th>
                        </tr>
                      </thead>
                      <tbody>
                        {stats.recentMaintenance.map((m) => (
                          <tr key={m.id}>
                            <td className="font-medium">{m.vessel?.name}</td>
                            <td>{formatMaintenanceType(m.type)}</td>
                            <td>{formatDate(m.scheduledAt)}</td>
                            <td>
                              <Badge variant="secondary">
                                {formatMaintenanceStatus(m.status)}
                              </Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </CardContent>
              </Card>
            </div>

            {stats.recentFuelLogs && stats.recentFuelLogs.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Son Yakıt Kayıtları</CardTitle>
                </CardHeader>
                <CardContent>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Tekne</th>
                        <th>Litre</th>
                        <th>Tutar</th>
                        <th>Tarih</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.recentFuelLogs.map((f) => (
                        <tr key={f.id}>
                          <td className="font-medium">{f.vessel?.name}</td>
                          <td>{f.liters} L</td>
                          <td>{formatCurrency(f.totalCost)}</td>
                          <td>{formatDate(f.deliveredAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </div>
    </NauticalNav>
  );
}
