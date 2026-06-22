'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Anchor, Save } from 'lucide-react';
import { NauticalNav } from '@/components/nautical-nav';
import {
  LoadingSpinner,
  ErrorState,
  AuthLoadingScreen,
  ToastBanner,
} from '@/components/states';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';
import { formatUserRole } from '@/lib/utils';

interface MarinaProfile {
  id: string;
  name: string;
  address: string;
  city: string;
  region: string;
  phone: string;
  email: string;
  berthCount: number;
  season: string;
}

const emptyProfile: MarinaProfile = {
  id: '',
  name: '',
  address: '',
  city: '',
  region: '',
  phone: '',
  email: '',
  berthCount: 0,
  season: 'summer',
};

const SEASONS = [
  { value: 'summer', label: 'Yaz Sezonu' },
  { value: 'winter', label: 'Kış Sezonu' },
  { value: 'year_round', label: 'Yıl Boyu' },
];

export default function SettingsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [profile, setProfile] = useState<MarinaProfile>(emptyProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  const [toast, setToast] = useState({ message: '', type: 'success' as 'success' | 'error' });

  useEffect(() => {
    if (!authLoading && !user) router.push('/login');
  }, [user, authLoading, router]);

  const load = () => {
    setLoading(true);
    setError(false);
    api.marina
      .get()
      .then((data) => setProfile(data as MarinaProfile))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (user) load();
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setToast({ message: '', type: 'success' });
    try {
      const updated = (await api.marina.update({
        name: profile.name,
        address: profile.address,
        city: profile.city,
        region: profile.region,
        phone: profile.phone,
        email: profile.email,
        berthCount: profile.berthCount,
        season: profile.season,
      })) as MarinaProfile;
      setProfile(updated);
      setToast({ message: 'Marina profili başarıyla güncellendi.', type: 'success' });
    } catch (err: unknown) {
      setToast({
        message: err instanceof Error ? err.message : 'Kayıt sırasında hata oluştu',
        type: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  if (authLoading || !user) return <AuthLoadingScreen />;

  return (
    <NauticalNav>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-3xl font-bold">Ayarlar</h1>
          <p className="text-muted-foreground">Marina profil bilgilerinizi ve sezon ayarlarınızı yönetin</p>
        </div>

        <ToastBanner
          message={toast.message}
          type={toast.type}
          onDismiss={() => setToast({ message: '', type: 'success' })}
        />

        {loading && <LoadingSpinner />}
        {error && <ErrorState onRetry={load} />}

        {!loading && !error && (
          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Marina Profili</CardTitle>
                <CardDescription>Liman bilgilerinizi güncelleyin</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSave} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Marina Adı</Label>
                    <Input
                      id="name"
                      value={profile.name}
                      onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                      required
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="city">Şehir</Label>
                      <Input
                        id="city"
                        value={profile.city}
                        onChange={(e) => setProfile({ ...profile, city: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="region">Bölge</Label>
                      <Input
                        id="region"
                        value={profile.region}
                        onChange={(e) => setProfile({ ...profile, region: e.target.value })}
                        placeholder="Ege, Akdeniz..."
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="address">Adres</Label>
                    <Input
                      id="address"
                      value={profile.address}
                      onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="phone">Telefon</Label>
                      <Input
                        id="phone"
                        type="tel"
                        value={profile.phone}
                        onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">E-posta</Label>
                      <Input
                        id="email"
                        type="email"
                        value={profile.email}
                        onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="berthCount">Bağlama Yeri Sayısı</Label>
                      <Input
                        id="berthCount"
                        type="number"
                        min={0}
                        value={profile.berthCount}
                        onChange={(e) =>
                          setProfile({ ...profile, berthCount: parseInt(e.target.value, 10) || 0 })
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="season">Sezon</Label>
                      <select
                        id="season"
                        value={profile.season}
                        onChange={(e) => setProfile({ ...profile, season: e.target.value })}
                        className="input-field"
                      >
                        {SEASONS.map((s) => (
                          <option key={s.value} value={s.value}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <Button type="submit" disabled={saving}>
                    <Save className="mr-2 h-4 w-4" />
                    {saving ? 'Kaydediliyor...' : 'Değişiklikleri Kaydet'}
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Anchor className="h-4 w-4 text-brass" />
                  Hesap Bilgileri
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Kullanıcı</p>
                  <p className="font-medium">
                    {user.firstName} {user.lastName}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">E-posta</p>
                  <p className="font-medium">{user.email}</p>
                </div>
                {user.role && (
                  <div>
                    <p className="text-muted-foreground">Rol</p>
                    <p className="font-medium">{formatUserRole(user.role)}</p>
                  </div>
                )}
                <div className="rounded-lg bg-muted/50 p-4">
                  <p className="text-xs text-muted-foreground">
                    Marina ID: <span className="font-mono">{user.marinaId?.slice(0, 8)}...</span>
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </NauticalNav>
  );
}
