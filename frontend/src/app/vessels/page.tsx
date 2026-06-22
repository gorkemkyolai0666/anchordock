'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Pencil, Trash2, X, Search } from 'lucide-react';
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
import { unwrapList, formatVesselType, formatVesselStatus } from '@/lib/utils';

interface Owner {
  id: string;
  fullName: string;
}

interface Vessel {
  id: string;
  name: string;
  registration: string;
  type: string;
  lengthM: number;
  beamM: number;
  draftM: number;
  status: string;
  flag: string;
  notes: string;
  ownerId: string;
  owner?: { fullName: string };
}

const emptyForm = {
  name: '',
  registration: '',
  type: 'motor_yacht',
  lengthM: '15',
  beamM: '4.5',
  draftM: '1.8',
  status: 'moored',
  flag: 'TR',
  ownerId: '',
  notes: '',
};

const VESSEL_TYPES = ['motor_yacht', 'sailing_yacht', 'catamaran', 'fishing_boat', 'dinghy'];
const VESSEL_STATUSES = ['moored', 'at_sea', 'maintenance', 'dry_dock'];

export default function VesselsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [vessels, setVessels] = useState<Vessel[]>([]);
  const [owners, setOwners] = useState<Owner[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState('');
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
    Promise.all([api.vessels.list(), api.owners.list()])
      .then(([vRes, oRes]) => {
        setVessels(unwrapList<Vessel>(vRes as Vessel[] | { data: Vessel[] }));
        setOwners(unwrapList<Owner>(oRes as Owner[] | { data: Owner[] }));
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (user) load();
  }, [user]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...emptyForm, ownerId: owners[0]?.id || '' });
    setModalOpen(true);
  };

  const openEdit = (vessel: Vessel) => {
    setEditingId(vessel.id);
    setForm({
      name: vessel.name,
      registration: vessel.registration || '',
      type: vessel.type,
      lengthM: String(vessel.lengthM),
      beamM: String(vessel.beamM),
      draftM: String(vessel.draftM),
      status: vessel.status,
      flag: vessel.flag || 'TR',
      ownerId: vessel.ownerId,
      notes: vessel.notes || '',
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
        name: form.name,
        registration: form.registration,
        type: form.type,
        lengthM: parseFloat(form.lengthM),
        beamM: parseFloat(form.beamM),
        draftM: parseFloat(form.draftM),
        status: form.status,
        flag: form.flag,
        ownerId: form.ownerId,
        notes: form.notes,
      };
      if (editingId) {
        await api.vessels.update(editingId, payload);
        setToast({ message: 'Tekne güncellendi.', type: 'success' });
      } else {
        await api.vessels.create(payload);
        setToast({ message: 'Yeni tekne eklendi.', type: 'success' });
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
    if (!confirm('Bu tekneyi silmek istediğinize emin misiniz?')) return;
    try {
      await api.vessels.delete(id);
      setToast({ message: 'Tekne silindi.', type: 'success' });
      load();
    } catch (err: unknown) {
      setToast({
        message: err instanceof Error ? err.message : 'Silme başarısız',
        type: 'error',
      });
    }
  };

  const filtered = vessels.filter((v) =>
    `${v.name} ${v.registration} ${v.owner?.fullName || ''}`.toLowerCase().includes(search.toLowerCase()),
  );

  if (authLoading || !user) return <AuthLoadingScreen />;

  return (
    <NauticalNav>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold">Tekneler</h1>
            <p className="text-muted-foreground">{vessels.length} kayıtlı tekne</p>
          </div>
          <Button onClick={openCreate} disabled={owners.length === 0}>
            <Plus className="mr-2 h-4 w-4" />
            Yeni Tekne
          </Button>
        </div>

        <ToastBanner
          message={toast.message}
          type={toast.type}
          onDismiss={() => setToast({ message: '', type: 'success' })}
        />

        {owners.length === 0 && !loading && (
          <ToastBanner
            message="Tekne eklemek için önce en az bir sahip kaydı oluşturmalısınız."
            type="error"
          />
        )}

        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Tekne ara..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        {loading && <LoadingSpinner />}
        {error && <ErrorState onRetry={load} />}
        {!loading && !error && filtered.length === 0 && (
          <EmptyState
            title="Henüz tekne kaydı yok"
            description="Marina envanterinize tekneleri ekleyin."
            action={
              owners.length > 0 ? (
                <Button onClick={openCreate}>
                  <Plus className="mr-2 h-4 w-4" />
                  Tekne Ekle
                </Button>
              ) : undefined
            }
          />
        )}

        {!loading && !error && filtered.length > 0 && (
          <div className="glass-card overflow-hidden rounded-xl">
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead className="bg-muted/30">
                  <tr>
                    <th className="pl-6">Tekne Adı</th>
                    <th>Sahip</th>
                    <th>Tip</th>
                    <th>Boyutlar</th>
                    <th>Bayrak</th>
                    <th>Durum</th>
                    <th className="pr-6 text-right">İşlemler</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((vessel) => (
                    <tr key={vessel.id}>
                      <td className="pl-6">
                        <div className="font-medium">{vessel.name}</div>
                        <div className="text-xs text-muted-foreground">{vessel.registration || '—'}</div>
                      </td>
                      <td>{vessel.owner?.fullName || '—'}</td>
                      <td>{formatVesselType(vessel.type)}</td>
                      <td className="text-sm">
                        {vessel.lengthM}×{vessel.beamM}m · D{vessel.draftM}m
                      </td>
                      <td>{vessel.flag}</td>
                      <td>
                        <Badge variant="secondary">{formatVesselStatus(vessel.status)}</Badge>
                      </td>
                      <td className="pr-6">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon" onClick={() => openEdit(vessel)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-coral"
                            onClick={() => handleDelete(vessel.id)}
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
                {editingId ? 'Tekne Düzenle' : 'Yeni Tekne'}
              </h2>
              <button onClick={closeModal}>
                <X className="h-5 w-5 text-muted-foreground" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="name">Tekne Adı *</Label>
                <Input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ownerId">Sahip *</Label>
                <select id="ownerId" value={form.ownerId} onChange={(e) => setForm({ ...form, ownerId: e.target.value })} className="input-field" required>
                  <option value="">Seçin...</option>
                  {owners.map((o) => (
                    <option key={o.id} value={o.id}>{o.fullName}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="registration">Tescil No</Label>
                <Input id="registration" value={form.registration} onChange={(e) => setForm({ ...form, registration: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="type">Tip</Label>
                <select id="type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="input-field">
                  {VESSEL_TYPES.map((t) => (
                    <option key={t} value={t}>{formatVesselType(t)}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="status">Durum</Label>
                <select id="status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="input-field">
                  {VESSEL_STATUSES.map((s) => (
                    <option key={s} value={s}>{formatVesselStatus(s)}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="lengthM">Uzunluk (m)</Label>
                <Input id="lengthM" type="number" step="0.1" value={form.lengthM} onChange={(e) => setForm({ ...form, lengthM: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="beamM">Genişlik (m)</Label>
                <Input id="beamM" type="number" step="0.1" value={form.beamM} onChange={(e) => setForm({ ...form, beamM: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="draftM">Draft (m)</Label>
                <Input id="draftM" type="number" step="0.1" value={form.draftM} onChange={(e) => setForm({ ...form, draftM: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="flag">Bayrak</Label>
                <Input id="flag" value={form.flag} onChange={(e) => setForm({ ...form, flag: e.target.value })} />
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
