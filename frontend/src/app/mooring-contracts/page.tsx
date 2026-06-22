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
  formatContractStatus,
  formatCurrency,
  formatDate,
} from '@/lib/utils';

interface Owner {
  id: string;
  fullName: string;
}

interface Berth {
  id: string;
  code: string;
}

interface Vessel {
  id: string;
  name: string;
}

interface Contract {
  id: string;
  startDate: string;
  endDate: string;
  status: string;
  monthlyFee: number;
  depositPaid: number;
  autoRenew: boolean;
  notes: string;
  ownerId: string;
  berthId: string;
  vesselId?: string;
  owner?: { fullName: string };
  berth?: { code: string };
  vessel?: { name: string };
}

const emptyForm = {
  startDate: '',
  endDate: '',
  status: 'active',
  monthlyFee: '5000',
  depositPaid: '0',
  autoRenew: true,
  notes: '',
  ownerId: '',
  berthId: '',
  vesselId: '',
};

const CONTRACT_STATUSES = ['draft', 'active', 'expiring', 'expired', 'cancelled'];

export default function MooringContractsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [owners, setOwners] = useState<Owner[]>([]);
  const [berths, setBerths] = useState<Berth[]>([]);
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
    Promise.all([
      api.mooringContracts.list(),
      api.owners.list(),
      api.berths.list(),
      api.vessels.list(),
    ])
      .then(([cRes, oRes, bRes, vRes]) => {
        setContracts(unwrapList<Contract>(cRes as Contract[] | { data: Contract[] }));
        setOwners(unwrapList<Owner>(oRes as Owner[] | { data: Owner[] }));
        setBerths(unwrapList<Berth>(bRes as Berth[] | { data: Berth[] }));
        setVessels(unwrapList<Vessel>(vRes as Vessel[] | { data: Vessel[] }));
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (user) load();
  }, [user]);

  const openCreate = () => {
    setEditingId(null);
    const today = new Date().toISOString().split('T')[0];
    const nextYear = new Date();
    nextYear.setFullYear(nextYear.getFullYear() + 1);
    setForm({
      ...emptyForm,
      startDate: today,
      endDate: nextYear.toISOString().split('T')[0],
      ownerId: owners[0]?.id || '',
      berthId: berths[0]?.id || '',
      vesselId: vessels[0]?.id || '',
    });
    setModalOpen(true);
  };

  const openEdit = (contract: Contract) => {
    setEditingId(contract.id);
    setForm({
      startDate: contract.startDate.split('T')[0],
      endDate: contract.endDate.split('T')[0],
      status: contract.status,
      monthlyFee: String(contract.monthlyFee),
      depositPaid: String(contract.depositPaid),
      autoRenew: contract.autoRenew,
      notes: contract.notes || '',
      ownerId: contract.ownerId,
      berthId: contract.berthId,
      vesselId: contract.vesselId || '',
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
        startDate: form.startDate,
        endDate: form.endDate,
        status: form.status,
        monthlyFee: parseFloat(form.monthlyFee),
        depositPaid: parseFloat(form.depositPaid),
        autoRenew: form.autoRenew,
        notes: form.notes,
        ownerId: form.ownerId,
        berthId: form.berthId,
        vesselId: form.vesselId || undefined,
      };
      if (editingId) {
        await api.mooringContracts.update(editingId, payload);
        setToast({ message: 'Sözleşme güncellendi.', type: 'success' });
      } else {
        await api.mooringContracts.create(payload);
        setToast({ message: 'Yeni sözleşme oluşturuldu.', type: 'success' });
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
    if (!confirm('Bu sözleşmeyi silmek istediğinize emin misiniz?')) return;
    try {
      await api.mooringContracts.delete(id);
      setToast({ message: 'Sözleşme silindi.', type: 'success' });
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
            <h1 className="font-display text-3xl font-bold">Bağlama Sözleşmeleri</h1>
            <p className="text-muted-foreground">{contracts.length} kayıtlı sözleşme</p>
          </div>
          <Button onClick={openCreate} disabled={owners.length === 0 || berths.length === 0}>
            <Plus className="mr-2 h-4 w-4" />
            Yeni Sözleşme
          </Button>
        </div>

        <ToastBanner
          message={toast.message}
          type={toast.type}
          onDismiss={() => setToast({ message: '', type: 'success' })}
        />

        {loading && <LoadingSpinner />}
        {error && <ErrorState onRetry={load} />}
        {!loading && !error && contracts.length === 0 && (
          <EmptyState
            title="Henüz sözleşme yok"
            description="Sahip ve bağlama yeri tanımladıktan sonra sözleşme oluşturabilirsiniz."
            action={
              owners.length > 0 && berths.length > 0 ? (
                <Button onClick={openCreate}>
                  <Plus className="mr-2 h-4 w-4" />
                  Sözleşme Oluştur
                </Button>
              ) : undefined
            }
          />
        )}

        {!loading && !error && contracts.length > 0 && (
          <div className="glass-card overflow-hidden rounded-xl">
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead className="bg-muted/30">
                  <tr>
                    <th className="pl-6">Sahip</th>
                    <th>Tekne</th>
                    <th>Bağlama Yeri</th>
                    <th>Dönem</th>
                    <th>Aylık Ücret</th>
                    <th>Durum</th>
                    <th className="pr-6 text-right">İşlemler</th>
                  </tr>
                </thead>
                <tbody>
                  {contracts.map((c) => (
                    <tr key={c.id}>
                      <td className="pl-6 font-medium">{c.owner?.fullName}</td>
                      <td>{c.vessel?.name || '—'}</td>
                      <td className="font-display text-brass">{c.berth?.code}</td>
                      <td className="text-sm">
                        {formatDate(c.startDate)} — {formatDate(c.endDate)}
                      </td>
                      <td>{formatCurrency(c.monthlyFee)}</td>
                      <td>
                        <Badge variant={c.status === 'active' ? 'success' : 'secondary'}>
                          {formatContractStatus(c.status)}
                        </Badge>
                      </td>
                      <td className="pr-6">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon" onClick={() => openEdit(c)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-coral"
                            onClick={() => handleDelete(c.id)}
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
                {editingId ? 'Sözleşme Düzenle' : 'Yeni Sözleşme'}
              </h2>
              <button onClick={closeModal}>
                <X className="h-5 w-5 text-muted-foreground" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="ownerId">Sahip *</Label>
                <select id="ownerId" value={form.ownerId} onChange={(e) => setForm({ ...form, ownerId: e.target.value })} className="input-field" required>
                  {owners.map((o) => (
                    <option key={o.id} value={o.id}>{o.fullName}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="berthId">Bağlama Yeri *</Label>
                <select id="berthId" value={form.berthId} onChange={(e) => setForm({ ...form, berthId: e.target.value })} className="input-field" required>
                  {berths.map((b) => (
                    <option key={b.id} value={b.id}>{b.code}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="vesselId">Tekne</Label>
                <select id="vesselId" value={form.vesselId} onChange={(e) => setForm({ ...form, vesselId: e.target.value })} className="input-field">
                  <option value="">Seçilmedi</option>
                  {vessels.map((v) => (
                    <option key={v.id} value={v.id}>{v.name}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="startDate">Başlangıç *</Label>
                <Input id="startDate" type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endDate">Bitiş *</Label>
                <Input id="endDate" type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="monthlyFee">Aylık Ücret (₺)</Label>
                <Input id="monthlyFee" type="number" value={form.monthlyFee} onChange={(e) => setForm({ ...form, monthlyFee: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="depositPaid">Depozito (₺)</Label>
                <Input id="depositPaid" type="number" value={form.depositPaid} onChange={(e) => setForm({ ...form, depositPaid: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="status">Durum</Label>
                <select id="status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="input-field">
                  {CONTRACT_STATUSES.map((s) => (
                    <option key={s} value={s}>{formatContractStatus(s)}</option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-2 pt-6">
                <input
                  id="autoRenew"
                  type="checkbox"
                  checked={form.autoRenew}
                  onChange={(e) => setForm({ ...form, autoRenew: e.target.checked })}
                  className="h-4 w-4"
                />
                <Label htmlFor="autoRenew">Otomatik yenileme</Label>
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="notes">Notlar</Label>
                <Input id="notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
              </div>
              <div className="flex gap-2 sm:col-span-2">
                <Button type="submit" disabled={submitting} className="flex-1">
                  {submitting ? 'Kaydediliyor...' : editingId ? 'Güncelle' : 'Oluştur'}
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
