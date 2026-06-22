import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(date));
}

export function formatDateTime(date: string | Date): string {
  return new Intl.DateTimeFormat('tr-TR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatPercent(value: number): string {
  return `%${Math.round(value)}`;
}

const BERTH_STATUS: Record<string, string> = {
  available: 'Müsait',
  occupied: 'Dolu',
  reserved: 'Rezerve',
  maintenance: 'Bakımda',
};

export function formatBerthStatus(status: string): string {
  return BERTH_STATUS[status] || status;
}

const BERTH_TYPE: Record<string, string> = {
  fixed: 'Sabit',
  floating: 'Yüzer',
  mooring_buoy: 'Şamandıra',
  dry_stack: 'Kuru Yığın',
};

export function formatBerthType(type: string): string {
  return BERTH_TYPE[type] || type;
}

const VESSEL_TYPE: Record<string, string> = {
  motor_yacht: 'Motor Yat',
  sailing_yacht: 'Yelkenli Yat',
  catamaran: 'Katamaran',
  fishing_boat: 'Balıkçı Teknesi',
  dinghy: 'Bot',
};

export function formatVesselType(type: string): string {
  return VESSEL_TYPE[type] || type;
}

const VESSEL_STATUS: Record<string, string> = {
  moored: 'Bağlı',
  at_sea: 'Denizde',
  maintenance: 'Bakımda',
  dry_dock: 'Kuru Havuz',
};

export function formatVesselStatus(status: string): string {
  return VESSEL_STATUS[status] || status;
}

const CONTRACT_STATUS: Record<string, string> = {
  draft: 'Taslak',
  active: 'Aktif',
  expiring: 'Sona Eriyor',
  expired: 'Süresi Doldu',
  cancelled: 'İptal',
};

export function formatContractStatus(status: string): string {
  return CONTRACT_STATUS[status] || status;
}

const MAINTENANCE_TYPE: Record<string, string> = {
  hull_cleaning: 'Gövde Temizliği',
  engine_service: 'Motor Servisi',
  electrical: 'Elektrik',
  rigging: 'Donanım',
  painting: 'Boyama',
  safety_inspection: 'Güvenlik Denetimi',
};

export function formatMaintenanceType(type: string): string {
  return MAINTENANCE_TYPE[type] || type;
}

const MAINTENANCE_STATUS: Record<string, string> = {
  scheduled: 'Planlandı',
  in_progress: 'Devam Ediyor',
  completed: 'Tamamlandı',
  cancelled: 'İptal',
};

export function formatMaintenanceStatus(status: string): string {
  return MAINTENANCE_STATUS[status] || status;
}

const FUEL_TYPE: Record<string, string> = {
  diesel: 'Dizel',
  gasoline: 'Benzin',
  lpg: 'LPG',
};

export function formatFuelType(type: string): string {
  return FUEL_TYPE[type] || type;
}

const USER_ROLE: Record<string, string> = {
  admin: 'Yönetici',
  dock_master: 'Liman Ustası',
  dock_staff: 'Liman Personeli',
  accountant: 'Muhasebe',
};

export function formatUserRole(role: string): string {
  return USER_ROLE[role] || role;
}

export function unwrapList<T>(response: T[] | { data: T[] }): T[] {
  if (Array.isArray(response)) return response;
  return response.data ?? [];
}
