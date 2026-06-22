'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { useTheme } from '@/lib/theme-context';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Users,
  Anchor,
  Ship,
  FileText,
  Wrench,
  Fuel,
  Settings,
  Moon,
  Sun,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useState } from 'react';

const navItems = [
  { href: '/dashboard', label: 'Panel', icon: LayoutDashboard },
  { href: '/owners', label: 'Sahipler', icon: Users },
  { href: '/berths', label: 'Bağlama Yerleri', icon: Anchor },
  { href: '/vessels', label: 'Tekneler', icon: Ship },
  { href: '/mooring-contracts', label: 'Sözleşmeler', icon: FileText },
  { href: '/maintenance-tasks', label: 'Bakım', icon: Wrench },
  { href: '/fuel-logs', label: 'Yakıt', icon: Fuel },
  { href: '/settings', label: 'Ayarlar', icon: Settings },
];

export function NauticalNav({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex h-16 items-center justify-between gap-4">
            <Link href="/dashboard" className="flex shrink-0 items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy shadow-lg">
                <Anchor className="h-5 w-5 text-brass" strokeWidth={2.5} />
              </div>
              <div className="hidden sm:block">
                <div className="font-display text-lg font-bold leading-tight text-foreground">
                  AnchorDock
                </div>
                <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                  Marina Yönetimi
                </div>
              </div>
            </Link>

            <nav className="hidden lg:flex flex-1 items-center justify-center gap-1">
              {navItems.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'relative px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap',
                      active ? 'text-brass' : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {item.label}
                    {active && (
                      <span className="absolute bottom-0 left-3 right-3 h-0.5 rounded-full bg-brass" />
                    )}
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-2">
              <span className="hidden md:inline text-xs text-muted-foreground truncate max-w-[120px]">
                {user?.firstName} {user?.lastName}
              </span>
              <button
                onClick={toggleTheme}
                className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                aria-label="Tema değiştir"
              >
                {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              <button
                onClick={handleLogout}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs text-coral transition-colors hover:bg-coral/10"
              >
                <LogOut size={14} />
                Çıkış
              </button>
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="rounded-lg p-2 text-muted-foreground lg:hidden"
                aria-label="Menü"
              >
                {mobileOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>

          {mobileOpen && (
            <nav className="border-t border-border/60 py-3 lg:hidden">
              <div className="flex flex-wrap gap-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium',
                        active
                          ? 'bg-brass/10 text-brass border-b-2 border-brass'
                          : 'text-muted-foreground hover:bg-muted',
                      )}
                    >
                      <Icon size={16} />
                      {item.label}
                    </Link>
                  );
                })}
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-coral sm:hidden"
                >
                  <LogOut size={16} />
                  Çıkış Yap
                </button>
              </div>
            </nav>
          )}
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">{children}</main>
    </div>
  );
}

export function useRequireAuth() {
  const { user, loading } = useAuth();
  const router = useRouter();

  if (!loading && !user) {
    router.push('/login');
  }

  return { user, loading };
}
