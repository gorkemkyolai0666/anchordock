'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { useTheme } from '@/lib/theme-context';
import { Anchor, Ship, FileText, Wrench, Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LoadingSpinner } from '@/components/states';

const features = [
  {
    icon: Anchor,
    title: 'Bağlama Yeri Yönetimi',
    desc: 'Sabit, yüzer ve şamandıra bağlama yerlerinizi gerçek zamanlı durum takibiyle yönetin.',
  },
  {
    icon: Ship,
    title: 'Tekne & Sahip Kayıtları',
    desc: 'Tekne envanterinizi, sahip bilgilerini ve bağlama geçmişini tek merkezden takip edin.',
  },
  {
    icon: FileText,
    title: 'Bağlama Sözleşmeleri',
    desc: 'Sezonluk ve yıllık sözleşmeleri, depozito ve otomatik yenileme ayarlarıyla yönetin.',
  },
  {
    icon: Wrench,
    title: 'Bakım & Yakıt Takibi',
    desc: 'Gövde temizliğinden motor servisine, yakıt ikmal kayıtlarına kadar tüm operasyonlar elinizin altında.',
  },
];

export default function HomePage() {
  const { user, loading } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.push('/dashboard');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy shadow-lg">
              <Anchor className="h-5 w-5 text-brass" strokeWidth={2.5} />
            </div>
            <div>
              <span className="font-display text-2xl font-bold text-foreground">AnchorDock</span>
              <p className="text-[10px] uppercase tracking-[0.25em] leading-none text-muted-foreground">
                Marina Yönetim SaaS
              </p>
            </div>
          </Link>
          <nav className="flex items-center gap-3">
            <button
              onClick={toggleTheme}
              className="rounded-lg p-2 text-muted-foreground hover:bg-muted"
              aria-label="Tema değiştir"
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <Link href="/login">
              <Button variant="ghost" className="hidden sm:inline-flex">
                Giriş Yap
              </Button>
            </Link>
            <Link href="/register">
              <Button>Marina Kaydı</Button>
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <section className="nautical-hero">
          <div className="relative mx-auto max-w-6xl px-6 py-24 md:py-36">
            <div className="max-w-2xl">
              <p className="mb-6 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.3em] text-seafoam">
                <Anchor size={14} />
                Türkiye Marinaları İçin
              </p>
              <h1 className="font-display text-5xl font-bold leading-[1.1] text-white md:text-7xl">
                Limanınız,
                <br />
                <span className="text-brass">tam kontrol altında</span>
              </h1>
              <p className="mt-8 max-w-lg text-lg leading-relaxed text-white/70 md:text-xl">
                Bağlama yerlerinden sözleşmelere, tekne bakımından yakıt kayıtlarına — marina
                operasyonlarınızı tek platformda yönetin.
              </p>
              <div className="mt-10 flex flex-wrap gap-4">
                <Link href="/register">
                  <Button size="lg" className="px-8">
                    Marina Kaydı Oluştur
                  </Button>
                </Link>
                <Link href="/login">
                  <Button
                    size="lg"
                    variant="outline"
                    className="border-white/20 bg-white/5 px-8 text-white hover:bg-white/10 hover:text-white"
                  >
                    Demo Giriş
                  </Button>
                </Link>
              </div>
            </div>

            <div className="mt-16 hidden md:block">
              <div className="hero-glass max-w-md">
                <p className="text-xs uppercase tracking-widest text-brass">Canlı Durum</p>
                <p className="mt-2 font-display text-3xl font-bold text-white">%87 Doluluk</p>
                <p className="mt-1 text-sm text-white/60">142 / 163 bağlama yeri aktif</p>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full w-[87%] rounded-full bg-gradient-to-r from-seafoam to-brass" />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-t border-border bg-muted/30">
          <div className="mx-auto max-w-6xl px-6 py-20">
            <div className="mb-12 text-center">
              <h2 className="font-display text-3xl font-bold md:text-4xl">
                Marina operasyonları için eksiksiz çözüm
              </h2>
              <p className="mt-3 text-muted-foreground">
                Bodrum&apos;dan İstanbul&apos;a, tüm Türk kıyılarındaki marinalar için tasarlandı
              </p>
            </div>
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
              {features.map((feature) => {
                const Icon = feature.icon;
                return (
                  <div key={feature.title} className="glass-card rounded-xl p-6">
                    <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-brass/10">
                      <Icon className="h-5 w-5 text-brass" />
                    </div>
                    <h3 className="font-display text-lg font-semibold">{feature.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{feature.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="nautical-hero">
          <div className="relative mx-auto max-w-6xl px-6 py-20 text-center">
            <h2 className="font-display text-3xl font-bold text-white md:text-4xl">
              Marina yönetimini dijitalleştirin
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-white/70">
              Ücretsiz deneme ile hemen başlayın. Kredi kartı gerekmez, kurulum 5 dakika sürer.
            </p>
            <Link href="/register" className="mt-8 inline-block">
              <Button size="lg" className="px-10">
                Hemen Başlayın
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-border py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 sm:flex-row">
          <div className="flex items-center gap-2">
            <Anchor className="h-4 w-4 text-brass" />
            <span className="font-display text-sm font-semibold">AnchorDock</span>
          </div>
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} AnchorDock. Türk marinaları için premium yönetim platformu.
          </p>
        </div>
      </footer>
    </div>
  );
}
