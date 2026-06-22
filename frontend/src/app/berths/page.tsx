'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Pencil, Trash2, X, LayoutGrid, List } from 'lucide-react';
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
  formatBerthStatus,
  formatBerthType,
  formatCurrency,
} from '@/lib/utils';
import { cn } from '@/lib/utils';

interface Berth {
  id: string;
  code: string;
  pier: string;
  lengthM: number;
  widthM: number;
  maxDraftM: number;
  type: string;
  status: string;
  monthlyRate: number;
  powerAmps: number;
  waterSupply: boolean;
  notes: string;
}

const emptyForm = {
  code: '',
  pier: '',
  lengthM: '12',
  widthM: '4',
  maxDraftM: '2',
  type: 'fixed',
  status: 'available',
  monthlyRate: '5000',
  powerAmps: '16',
  waterSupply: false,
  notes: '',
};

const BERTH_TYPES = ['fixed', 'floating', 'mooring_buoy', 'dry_stack'];
const BERTH_STATUSES = ['available', 'occupied', 'reserved', 'maintenance'];

function statusBadgeVariant(status: string) {
  switch (status) {
    case 'available':
      return 'success' as const;
    case 'occupied':
      return 'navy' as const;
    case 'reserved':
      return 'default' as const;
    case 'maintenance':
      return 'warning' as const;
    default:
      return 'secondary' as const;
  }
}

export default function BerthsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [berths, setBerths] = useState<Berth[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [statusFilter, setStatusFilter] = useState('');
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
    api.berths
      .list(statusFilter ? { status: statusFilter } : undefined)
      .then((res) => setBerths(unwrapList<Berth>(res as Berth[] | { data: Berth[] })))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (user) load();
  }, [user, statusFilter]);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (berth: Berth) => {
    setEditingId(berth.id);
    setForm({
      code: berth.code,
      pier: berth.pier || '',
      lengthM: String(berth.lengthM),
      widthM: String(berth.widthM),
      maxDraftM: String(berth.maxDraftM),
      type: berth.type,
      status: berth.status,
      monthlyRate: String(berth.monthlyRate),
      powerAmps: String(berth.powerAmps),
      waterSupply: berth.waterSupply,
      notes: berth.notes || '',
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
      const payload = {
        code: form.code,
        pier: form.pier,
        lengthM: parseFloat(form.lengthM),
        widthM: parseFloat(form.widthM),
        maxDraftM: parseFloat(form.maxDraftM),
        type: form.type,
        status: form.status,
        monthlyRate: parseFloat(form.monthlyRate),
        powerAmps: parseInt(form.powerAmps, 10),
        waterSupply: form.waterSupply,
        notes: form.notes,
      };
      if (editingId) {
        await api.berths.update(editingId, payload);
        setToast({ message: 'Bağlama yeri güncellendi.', type: 'success' });
      } else {
        await api.berths.create(payload);
        setToast({ message: 'Yeni bağlama yeri eklendi.', type: 'success' });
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
    if (!confirm('Bu bağlama yerini silmek istediğinize emin misiniz?')) return;
    try {
      await api.berths.delete(id);
      setToast({ message: 'Bağlama yeri silindi.', type: 'success' });
      load();
    } catch (err: unknown) {
      setToast({
        message: err instanceof Error ? err.message : 'Silme başarısız',
        type: 'error',
      });
    }
  };

  if (authLoading || !user) return <AuthLoadingScreen />;

  return (
    <NauticalNav>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold">Bağlama Yerleri</h1>
            <p className="text-muted-foreground">{berths.length} kayıtlı yer</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex rounded-lg border border-border p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={cn(
                  'rounded-md p-2',
                  viewMode === 'grid' ? 'bg-brass/15 text-brass' : 'text-muted-foreground',
                )}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={cn(
                  'rounded-md p-2',
                  viewMode === 'table' ? 'bg-brass/15 text-brass' : 'text-muted-foreground',
                )}
              >
                <List className="h-4 w-4" />
              </button>
            </div>
            <Button onClick={openCreate}>
              <Plus className="mr-2 h-4 w-4" />
              Yeni Yer
            </Button>
          </div>
        </div>

        <ToastBanner
          message={toast.message}
          type={toast.type}
          onDismiss={() => setToast({ message: '', type: 'success' })}
        />

        <div className="flex flex-wrap gap-2">
          <Button
            variant={statusFilter === '' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setStatusFilter('')}
          >
            Tümü
          </Button>
          {BERTH_STATUSES.map((s) => (
            <Button
              key={s}
              variant={statusFilter === s ? 'default' : 'outline'}
              size="sm"
              onClick={() => setStatusFilter(s)}
            >
              {formatBerthStatus(s)}
            </Button>
          ))}
        </div>

        {loading && <LoadingSpinner />}
        {error && <ErrorState onRetry={load} />}
        {!loading && !error && berths.length === 0 && (
          <EmptyState
            title="Bağlama yeri tanımlanmamış"
            description="Marina planınıza bağlama yerlerini ekleyin."
            action={
              <Button onClick={openCreate}>
                <Plus className="mr-2 h-4 w-4" />
                Yer Ekle
              </Button>
            }
          />
        )}

        {!loading && !error && berths.length > 0 && viewMode === 'grid' && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {berths.map((berth) => (
              <div key={berth.id} className="berth-grid-card">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-display text-2xl font-bold text-brass">{berth.code}</p>
                    <p className="text-xs text-muted-foreground">{berth.pier || 'İskele belirtilmemiş'}</p>
                  </div>
                  <Badge variant={statusBadgeVariant(berth.status)}>
                    {formatBerthStatus(berth.status)}
                  </Badge>
                </div>
                <div className="mt-4 space-y-1 text-sm">
                  <p>
                    {berth.lengthM}m × {berth.widthM}m · Draft {berth.maxDraftM}m
                  </p>
                  <p className="text-muted-foreground">{formatBerthType(berth.type)}</p>
                  <p className="font-medium">{formatCurrency(berth.monthlyRate)}/ay</p>
                  <div className="flex gap-2 pt-1">
                    {berth.powerAmps > 0 && (
                      <Badge variant="outline">{berth.powerAmps}A</Badge>
                    )}
                    {berth.waterSupply && <Badge variant="outline">Su</Badge>}
                  </div>
                </div>
                <div className="mt-4 flex gap-1 border-t border-border/50 pt-3">
                  <Button variant="ghost" size="sm" onClick={() => openEdit(berth)}>
                    <Pencil className="mr-1 h-3 w-3" />
                    Düzenle
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-coral"
                    onClick={() => handleDelete(berth.id)}
                  >
                    <Trash2 className="mr-1 h-3 w-3" />
                    Sil
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && !error && berths.length > 0 && viewMode === 'table' && (
          <div className="glass-card overflow-hidden rounded-xl">
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead className="bg-muted/30">
                  <tr>
                    <th className="pl-6">Kod</th>
                    <th>İskele</th>
                    <th>Tip</th>
                    <th>Boyut</th>
                    <th>Aylık Ücret</th>
                    <th>Durum</th>
                    <th className="pr-6 text-right">İşlemler</th>
                  </tr>
                </thead>
                <tbody>
                  {berths.map((berth) => (
                    <tr key={berth.id}>
                      <td className="pl-6 font-display font-bold text-brass">{berth.code}</td>
                      <td>{berth.pier || '—'}</td>
                      <td>{formatBerthType(berth.type)}</td>
                      <td>
                        {berth.lengthM}×{berth.widthM}m
                      </td>
                      <td>{formatCurrency(berth.monthlyRate)}</td>
                      <td>
                        <Badge variant={statusBadgeVariant(berth.status)}>
                          {formatBerthStatus(berth.status)}
                        </Badge>
                      </td>
                      <td className="pr-6">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon" onClick={() => openEdit(berth)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-coral"
                            onClick={() => handleDelete(berth.id)}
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
          <div className="modal-content max-w-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold">
                {editingId ? 'Bağlama Yeri Düzenle' : 'Yeni Bağlama Yeri'}
              </h2>
              <button onClick={closeModal}>
                <X className="h-5 w-5 text-muted-foreground" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="code">Kod *</Label>
                <Input id="code" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pier">İskele</Label>
                <Input id="pier" value={form.pier} onChange={(e) => setForm({ ...form, pier: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="type">Tip</Label>
                <select id="type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="input-field">
                  {BERTH_TYPES.map((t) => (
                    <option key={t} value={t}>{formatBerthType(t)}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="status">Durum</Label>
                <select id="status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="input-field">
                  {BERTH_STATUSES.map((s) => (
                    <option key={s} value={s}>{formatBerthStatus(s)}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="lengthM">Uzunluk (m)</Label>
                <Input id="lengthM" type="number" step="0.1" value={form.lengthM} onChange={(e) => setForm({ ...form, lengthM: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="widthM">Genişlik (m)</Label>
                <Input id="widthM" type="number" step="0.1" value={form.widthM} onChange={(e) => setForm({ ...form, widthM: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="maxDraftM">Max Draft (m)</Label>
                <Input id="maxDraftM" type="number" step="0.1" value={form.maxDraftM} onChange={(e) => setForm({ ...form, maxDraftM: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="monthlyRate">Aylık Ücret (₺)</Label>
                <Input id="monthlyRate" type="number" value={form.monthlyRate} onChange={(e) => setForm({ ...form, monthlyRate: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="powerAmps">Elektrik (Amper)</Label>
                <Input id="powerAmps" type="number" value={form.powerAmps} onChange={(e) => setForm({ ...form, powerAmps: e.target.value })} />
              </div>
              <div className="flex items-center gap-2 pt-6">
                <input
                  id="waterSupply"
                  type="checkbox"
                  checked={form.waterSupply}
                  onChange={(e) => setForm({ ...form, waterSupply: e.target.checked })}
                  className="h-4 w-4 rounded border-border"
                />
                <Label htmlFor="waterSupply">Su bağlantısı var</Label>
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="notes">Notlar</Label>
                <Input id="notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
              </div>
              <div className="flex gap-2 sm:col-span-2">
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
