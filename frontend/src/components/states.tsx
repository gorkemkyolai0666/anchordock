'use client';

import { cn } from '@/lib/utils';
import { AlertCircle, Anchor, CheckCircle2, X } from 'lucide-react';

export function LoadingSpinner({ className, label = 'Yükleniyor...' }: { className?: string; label?: string }) {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-3 p-12', className)} role="status">
      <div className="relative h-10 w-10">
        <Anchor className="absolute inset-0 h-10 w-10 animate-pulse text-brass" />
        <div className="absolute inset-0 h-10 w-10 animate-spin rounded-full border-2 border-brass/30 border-t-brass" />
      </div>
      <span className="text-sm text-muted-foreground">{label}</span>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
  icon: Icon = Anchor,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
  icon?: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="glass-card flex flex-col items-center justify-center rounded-xl border-dashed p-12 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-brass/10">
        <Icon className="h-7 w-7 text-brass" />
      </div>
      <h3 className="font-display text-lg font-semibold">{title}</h3>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function ErrorState({
  title = 'Bir hata oluştu',
  description = 'Veriler yüklenirken bir hata oluştu. Lütfen tekrar deneyin.',
  onRetry,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="glass-card flex flex-col items-center justify-center rounded-xl border-coral/20 bg-coral/5 p-12 text-center">
      <AlertCircle className="mb-3 h-10 w-10 text-coral" />
      <h3 className="font-display text-lg font-semibold text-coral">{title}</h3>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">{description}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-4 rounded-lg bg-brass px-4 py-2 text-sm font-medium text-navy transition-colors hover:bg-brass-light"
        >
          Tekrar Dene
        </button>
      )}
    </div>
  );
}

export function ToastBanner({
  message,
  type = 'success',
  onDismiss,
}: {
  message: string;
  type?: 'success' | 'error';
  onDismiss?: () => void;
}) {
  if (!message) return null;

  return (
    <div
      className={cn(
        'mb-4 flex items-center gap-3 rounded-lg border px-4 py-3 text-sm animate-in fade-in slide-in-from-top-2',
        type === 'success'
          ? 'border-seafoam/30 bg-seafoam/10 text-seafoam-dark dark:text-seafoam-light'
          : 'border-coral/30 bg-coral/10 text-coral-dark dark:text-coral-light',
      )}
      role="alert"
    >
      {type === 'success' ? (
        <CheckCircle2 className="h-4 w-4 shrink-0" />
      ) : (
        <AlertCircle className="h-4 w-4 shrink-0" />
      )}
      <span className="flex-1">{message}</span>
      {onDismiss && (
        <button onClick={onDismiss} className="shrink-0 opacity-60 hover:opacity-100" aria-label="Kapat">
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

export function AuthLoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <LoadingSpinner label="Oturum kontrol ediliyor..." />
    </div>
  );
}
