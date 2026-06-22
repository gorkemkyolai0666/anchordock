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
  formatMaintenanceType,
  formatMaintenanceStatus,
  formatCurrency,
  formatDateTime,
} from '@/lib/utils';

interface Vessel {
  id: string;
  name: string;
}

interface MaintenanceTask {
  id: string;
  scheduledAt: string;
  type: string;
  status: string;
  technician: string;
  cost: number;
  notes: string;
  vesselId: string;
  vessel?: { name: string };
}

const emptyForm = {
  scheduledAt: '',
  type: 'hull_cleaning',
  status: 'scheduled',
  technician: '',
  cost: '0',
  notes: '',
  vesselId: '',
};

const MAINTENANCE_TYPES = [
  'hull_cleaning',
  'engine_service',
  'electrical',
  'rigging',
  'painting',
  'safety_inspection',
];
const MAINTENANCE_STATUSES = ['scheduled', 'in_progress', 'completed', 'cancelled'];

export default function MaintenanceTasksPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [tasks, setTasks] = useState<MaintenanceTask[]>([]);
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
    Promise.all([api.maintenanceTasks.list(), api.vessels.list()])
      .then(([tRes, vRes]) => {
        setTasks(unwrapList<MaintenanceTask>(tRes as MaintenanceTask[] | { data: MaintenanceTask[] }));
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
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setForm({
      ...emptyForm,
      scheduledAt: tomorrow.toISOString().slice(0, 16),
      vesselId: vessels[0]?.id || '',
    });
    setModalOpen(true);
  };

  const openEdit = (task: MaintenanceTask) => {
    setEditingId(task.id);
    setForm({
      scheduledAt: task.scheduledAt.slice(0, 16),
      type: task.type,
      status: task.status,
      technician: task.technician || '',
      cost: String(task.cost),
      notes: task.notes || '',
      vesselId: task.vesselId,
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
        scheduledAt: new Date(form.scheduledAt).toISOString(),
        type: form.type,
        status: form.status,
        technician: form.technician,
        cost: parseFloat(form.cost),
        notes: form.notes,
        vesselId: form.vesselId,
      };
      if (editingId) {
        await api.maintenanceTasks.update(editingId, payload);
        setToast({ message: 'Bakım görevi güncellendi.', type: 'success' });
      } else {
        await api.maintenanceTasks.create(payload);
        setToast({ message: 'Yeni bakım görevi planlandı.', type: 'success' });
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
    if (!confirm('Bu bakım görevini silmek istediğinize emin misiniz?')) return;
    try {
      await api.maintenanceTasks.delete(id);
      setToast({ message: 'Bakım görevi silindi.', type: 'success' });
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
            <h1 className="font-display text-3xl font-bold">Bakım Görevleri</h1>
            <p className="text-muted-foreground">{tasks.length} planlanmış görev</p>
          </div>
          <Button onClick={openCreate} disabled={vessels.length === 0}>
            <Plus className="mr-2 h-4 w-4" />
            Yeni Görev
          </Button>
        </div>

        <ToastBanner
          message={toast.message}
          type={toast.type}
          onDismiss={() => setToast({ message: '', type: 'success' })}
        />

        {loading && <LoadingSpinner />}
        {error && <ErrorState onRetry={load} />}
        {!loading && !error && tasks.length === 0 && (
          <EmptyState
            title="Bakım görevi yok"
            description="Tekne bakım ve servis işlerinizi planlayın."
            action={
              vessels.length > 0 ? (
                <Button onClick={openCreate}>
                  <Plus className="mr-2 h-4 w-4" />
                  Görev Planla
                </Button>
              ) : undefined
            }
          />
        )}

        {!loading && !error && tasks.length > 0 && (
          <div className="glass-card overflow-hidden rounded-xl">
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead className="bg-muted/30">
                  <tr>
                    <th className="pl-6">Tekne</th>
                    <th>İşlem Tipi</th>
                    <th>Planlanan Tarih</th>
                    <th>Teknisyen</th>
                    <th>Maliyet</th>
                    <th>Durum</th>
                    <th className="pr-6 text-right">İşlemler</th>
                  </tr>
                </thead>
                <tbody>
                  {tasks.map((task) => (
                    <tr key={task.id}>
                      <td className="pl-6 font-medium">{task.vessel?.name}</td>
                      <td>{formatMaintenanceType(task.type)}</td>
                      <td>{formatDateTime(task.scheduledAt)}</td>
                      <td className="text-muted-foreground">{task.technician || '—'}</td>
                      <td>{formatCurrency(task.cost)}</td>
                      <td>
                        <Badge
                          variant={
                            task.status === 'completed'
                              ? 'success'
                              : task.status === 'in_progress'
                                ? 'default'
                                : 'secondary'
                          }
                        >
                          {formatMaintenanceStatus(task.status)}
                        </Badge>
                      </td>
                      <td className="pr-6">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon" onClick={() => openEdit(task)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-coral"
                            onClick={() => handleDelete(task.id)}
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
                {editingId ? 'Görev Düzenle' : 'Yeni Bakım Görevi'}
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
                <Label htmlFor="type">İşlem Tipi</Label>
                <select id="type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="input-field">
                  {MAINTENANCE_TYPES.map((t) => (
                    <option key={t} value={t}>{formatMaintenanceType(t)}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="scheduledAt">Planlanan Tarih *</Label>
                <Input id="scheduledAt" type="datetime-local" value={form.scheduledAt} onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="technician">Teknisyen</Label>
                <Input id="technician" value={form.technician} onChange={(e) => setForm({ ...form, technician: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="cost">Maliyet (₺)</Label>
                  <Input id="cost" type="number" value={form.cost} onChange={(e) => setForm({ ...form, cost: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="status">Durum</Label>
                  <select id="status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="input-field">
                    {MAINTENANCE_STATUSES.map((s) => (
                      <option key={s} value={s}>{formatMaintenanceStatus(s)}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Notlar</Label>
                <Input id="notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
              </div>
              <div className="flex gap-2">
                <Button type="submit" disabled={submitting} className="flex-1">
                  {submitting ? 'Kaydediliyor...' : editingId ? 'Güncelle' : 'Planla'}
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
