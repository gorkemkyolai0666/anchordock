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
import { unwrapList } from '@/lib/utils';

interface Owner {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  address: string;
  taxId: string;
  notes: string;
  vessels?: Array<{ id: string; name: string }>;
}

const emptyForm = {
  fullName: '',
  phone: '',
  email: '',
  address: '',
  taxId: '',
  notes: '',
};

export default function OwnersPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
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
    api.owners
      .list()
      .then((res) => setOwners(unwrapList<Owner>(res as Owner[] | { data: Owner[] })))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (user) load();
  }, [user]);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (owner: Owner) => {
    setEditingId(owner.id);
    setForm({
      fullName: owner.fullName,
      phone: owner.phone,
      email: owner.email || '',
      address: owner.address || '',
      taxId: owner.taxId || '',
      notes: owner.notes || '',
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setToast({ message: '', type: 'success' });
    try {
      if (editingId) {
        await api.owners.update(editingId, form);
        setToast({ message: 'Sahip bilgileri güncellendi.', type: 'success' });
      } else {
        await api.owners.create(form);
        setToast({ message: 'Yeni sahip eklendi.', type: 'success' });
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
    if (!confirm('Bu sahibi silmek istediğinize emin misiniz?')) return;
    try {
      await api.owners.delete(id);
      setToast({ message: 'Sahip silindi.', type: 'success' });
      load();
    } catch (err: unknown) {
      setToast({
        message: err instanceof Error ? err.message : 'Silme başarısız',
        type: 'error',
      });
    }
  };

  const filtered = owners.filter((o) =>
    `${o.fullName} ${o.phone} ${o.email} ${o.taxId}`.toLowerCase().includes(search.toLowerCase()),
  );

  if (authLoading || !user) return <AuthLoadingScreen />;

  return (
    <NauticalNav>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold">Tekne Sahipleri</h1>
            <p className="text-muted-foreground">{owners.length} kayıtlı sahip</p>
          </div>
          <Button onClick={openCreate}>
            <Plus className="mr-2 h-4 w-4" />
            Yeni Sahip
          </Button>
        </div>

        <ToastBanner
          message={toast.message}
          type={toast.type}
          onDismiss={() => setToast({ message: '', type: 'success' })}
        />

        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Sahip ara..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        {loading && <LoadingSpinner />}
        {error && <ErrorState onRetry={load} />}
        {!loading && !error && filtered.length === 0 && (
          <EmptyState
            title="Henüz sahip kaydı yok"
            description="İlk tekne sahibinizi ekleyerek başlayın."
            action={
              <Button onClick={openCreate}>
                <Plus className="mr-2 h-4 w-4" />
                Sahip Ekle
              </Button>
            }
          />
        )}

        {!loading && !error && filtered.length > 0 && (
          <div className="glass-card overflow-hidden rounded-xl">
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead className="bg-muted/30">
                  <tr>
                    <th className="pl-6">Ad Soyad</th>
                    <th>Telefon</th>
                    <th>E-posta</th>
                    <th>Vergi No</th>
                    <th>Tekne</th>
                    <th className="pr-6 text-right">İşlemler</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((owner) => (
                    <tr key={owner.id}>
                      <td className="pl-6 font-medium">{owner.fullName}</td>
                      <td>{owner.phone}</td>
                      <td className="text-muted-foreground">{owner.email || '—'}</td>
                      <td>{owner.taxId || '—'}</td>
                      <td>
                        <Badge variant="secondary">{owner.vessels?.length ?? 0} tekne</Badge>
                      </td>
                      <td className="pr-6">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon" onClick={() => openEdit(owner)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-coral hover:text-coral"
                            onClick={() => handleDelete(owner.id)}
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
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold">
                {editingId ? 'Sahip Düzenle' : 'Yeni Sahip'}
              </h2>
              <button onClick={closeModal} className="text-muted-foreground hover:text-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="fullName">Ad Soyad *</Label>
                <Input
                  id="fullName"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Telefon *</Label>
                <Input
                  id="phone"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">E-posta</Label>
                <Input
                  id="email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="taxId">Vergi No</Label>
                <Input
                  id="taxId"
                  value={form.taxId}
                  onChange={(e) => setForm({ ...form, taxId: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="address">Adres</Label>
                <Input
                  id="address"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="notes">Notlar</Label>
                <Input
                  id="notes"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                />
              </div>
              <div className="flex gap-2 sm:col-span-2">
                <Button type="submit" disabled={submitting} className="flex-1">
                  {submitting ? 'Kaydediliyor...' : editingId ? 'Güncelle' : 'Ekle'}
                </Button>
                <Button type="button" variant="outline" onClick={closeModal}>
                  İptal
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </NauticalNav>
  );
}
