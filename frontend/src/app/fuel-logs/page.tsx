'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import { NauticalNav } from '@/components/nautical-nav';
import {
  LoadingSpinner,
  ErrorState,
  EmptyState,
  AuthLoadingScreen,
  ToastBanner,
} from '@/components/states';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';
import {
  unwrapList,
  formatFuelType,
  formatCurrency,
  formatDateTime,
} from '@/lib/utils';

interface Vessel {
  id: string;
  name: string;
}

interface FuelLog {
  id: string;
  deliveredAt: string;
  fuelType: string;
  liters: number;
  pricePerLiter: number;
  totalCost: number;
  pumpNumber: string;
  notes: string;
  vesselId: string;
  vessel?: { name: string };
}

const emptyForm = {
  deliveredAt: '',
  fuelType: 'diesel',
  liters: '100',
  pricePerLiter: '45',
  pumpNumber: '',
  notes: '',
  vesselId: '',
};

const FUEL_TYPES = ['diesel', 'gasoline', 'lpg'];

export default function FuelLogsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [logs, setLogs] = useState<FuelLog[]>([]);
  const [vessels, setVessels] = useState<Vessel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState({ message: '', type: 'success' as 'success' | 'error' });

  useEffect(() => {
    if (!authLoading && !user) router.push('/login');
  }, [user, authLoading, router]);

  const load = () => {
    setLoading(true);
    setError(false);
    Promise.all([api.fuelLogs.list(), api.vessels.list()])
      .then(([lRes, vRes]) => {
        setLogs(unwrapList<FuelLog>(lRes as FuelLog[] | { data: FuelLog[] }));
        setVessels(unwrapList<Vessel>(vRes as Vessel[] | { data: Vessel[] }));
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (user) load();
  }, [user]);

  const computedTotal = () => {
    const liters = parseFloat(form.liters) || 0;
    const price = parseFloat(form.pricePerLiter) || 0;
    return liters * price;
  };

  const openCreate = () => {
    setEditingId(null);
    setForm({
      ...emptyForm,
      deliveredAt: new Date().toISOString().slice(0, 16),
      vesselId: vessels[0]?.id || '',
    });
    setModalOpen(true);
  };

  const openEdit = (log: FuelLog) => {
    setEditingId(log.id);
    setForm({
      deliveredAt: log.deliveredAt.slice(0, 16),
      fuelType: log.fuelType,
      liters: String(log.liters),
      pricePerLiter: String(log.pricePerLiter),
      pumpNumber: log.pumpNumber || '',
      notes: log.notes || '',
      vesselId: log.vesselId,
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const liters = parseFloat(form.liters);
      const pricePerLiter = parseFloat(form.pricePerLiter);
      const payload = {
        deliveredAt: new Date(form.deliveredAt).toISOString(),
        fuelType: form.fuelType,
        liters,
        pricePerLiter,
        totalCost: liters * pricePerLiter,
        pumpNumber: form.pumpNumber,
        notes: form.notes,
        vesselId: form.vesselId,
      };
      if (editingId) {
        await api.fuelLogs.update(editingId, payload);
        setToast({ message: 'Yakıt kaydı güncellendi.', type: 'success' });
      } else {
        await api.fuelLogs.create(payload);
        setToast({ message: 'Yeni yakıt kaydı eklendi.', type: 'success' });
      }
      closeModal();
      load();
    } catch (err: unknown) {
      setToast({
        message: err instanceof Error ? err.message : 'İşlem başarısız',
        type: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Bu yakıt kaydını silmek istediğinize emin misiniz?')) return;
    try {
      await api.fuelLogs.delete(id);
      setToast({ message: 'Yakıt kaydı silindi.', type: 'success' });
      load();
    } catch (err: unknown) {
      setToast({
        message: err instanceof Error ? err.message : 'Silme başarısız',
        type: 'error',
      });
    }
  };

  const totalLiters = logs.reduce((sum, l) => sum + l.liters, 0);
  const totalCost = logs.reduce((sum, l) => sum + l.totalCost, 0);

  if (authLoading || !user) return <AuthLoadingScreen />;

  return (
    <NauticalNav>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold">Yakıt Kayıtları</h1>
            <p className="text-muted-foreground">{logs.length} ikmal kaydı</p>
          </div>
          <Button onClick={openCreate} disabled={vessels.length === 0}>
            <Plus className="mr-2 h-4 w-4" />
            Yeni Kayıt
          </Button>
        </div>

        <ToastBanner
          message={toast.message}
          type={toast.type}
          onDismiss={() => setToast({ message: '', type: 'success' })}
        />

        {logs.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="stat-card">
              <p className="text-xs uppercase tracking-wider text-muted-foreground">Toplam Litre</p>
              <p className="mt-1 font-display text-2xl font-bold">{totalLiters.toLocaleString('tr-TR')} L</p>
            </div>
            <div className="stat-card">
              <p className="text-xs uppercase tracking-wider text-muted-foreground">Toplam Tutar</p>
              <p className="mt-1 font-display text-2xl font-bold">{formatCurrency(totalCost)}</p>
            </div>
          </div>
        )}

        {loading && <LoadingSpinner />}
        {error && <ErrorState onRetry={load} />}
        {!loading && !error && logs.length === 0 && (
          <EmptyState
            title="Yakıt kaydı yok"
            description="Tekne yakıt ikmal işlemlerinizi buradan takip edin."
            action={
              vessels.length > 0 ? (
                <Button onClick={openCreate}>
                  <Plus className="mr-2 h-4 w-4" />
                  Kayıt Ekle
                </Button>
              ) : undefined
            }
          />
        )}

        {!loading && !error && logs.length > 0 && (
          <div className="glass-card overflow-hidden rounded-xl">
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead className="bg-muted/30">
                  <tr>
                    <th className="pl-6">Tekne</th>
                    <th>Yakıt Tipi</th>
                    <th>Litre</th>
                    <th>Birim Fiyat</th>
                    <th>Toplam</th>
                    <th>Pompa</th>
                    <th>Tarih</th>
                    <th className="pr-6 text-right">İşlemler</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log) => (
                    <tr key={log.id}>
                      <td className="pl-6 font-medium">{log.vessel?.name}</td>
                      <td>
                        <Badge variant="secondary">{formatFuelType(log.fuelType)}</Badge>
                      </td>
                      <td>{log.liters.toLocaleString('tr-TR')} L</td>
                      <td>{formatCurrency(log.pricePerLiter)}</td>
                      <td className="font-medium">{formatCurrency(log.totalCost)}</td>
                      <td className="text-muted-foreground">{log.pumpNumber || '—'}</td>
                      <td>{formatDateTime(log.deliveredAt)}</td>
                      <td className="pr-6">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon" onClick={() => openEdit(log)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-coral"
                            onClick={() => handleDelete(log.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content max-w-lg" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold">
                {editingId ? 'Kayıt Düzenle' : 'Yeni Yakıt Kaydı'}
              </h2>
              <button onClick={closeModal}>
                <X className="h-5 w-5 text-muted-foreground" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="vesselId">Tekne *</Label>
                <select id="vesselId" value={form.vesselId} onChange={(e) => setForm({ ...form, vesselId: e.target.value })} className="input-field" required>
                  {vessels.map((v) => (
                    <option key={v.id} value={v.id}>{v.name}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="deliveredAt">Teslim Tarihi *</Label>
                <Input id="deliveredAt" type="datetime-local" value={form.deliveredAt} onChange={(e) => setForm({ ...form, deliveredAt: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="fuelType">Yakıt Tipi</Label>
                <select id="fuelType" value={form.fuelType} onChange={(e) => setForm({ ...form, fuelType: e.target.value })} className="input-field">
                  {FUEL_TYPES.map((t) => (
                    <option key={t} value={t}>{formatFuelType(t)}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="liters">Litre *</Label>
                  <Input id="liters" type="number" step="0.1" value={form.liters} onChange={(e) => setForm({ ...form, liters: e.target.value })} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pricePerLiter">Birim Fiyat (₺)</Label>
                  <Input id="pricePerLiter" type="number" step="0.01" value={form.pricePerLiter} onChange={(e) => setForm({ ...form, pricePerLiter: e.target.value })} />
                </div>
              </div>
              <p className="text-sm text-muted-foreground">
                Toplam tutar: <span className="font-medium text-foreground">{formatCurrency(computedTotal())}</span>
              </p>
              <div className="space-y-2">
                <Label htmlFor="pumpNumber">Pompa No</Label>
                <Input id="pumpNumber" value={form.pumpNumber} onChange={(e) => setForm({ ...form, pumpNumber: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Notlar</Label>
                <Input id="notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
              </div>
              <div className="flex gap-2">
                <Button type="submit" disabled={submitting} className="flex-1">
                  {submitting ? 'Kaydediliyor...' : editingId ? 'Güncelle' : 'Ekle'}
                </Button>
                <Button type="button" variant="outline" onClick={closeModal}>İptal</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </NauticalNav>
  );
}
