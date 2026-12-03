// utils/formatters.ts

export function formatCurrency(
  amount: number,
  currency: string = 'INR',
): string {
  const formatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
  return formatter.format(amount);
}

export function formatDate(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatTime(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getRelativeTime(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diffMs = d.getTime() - now.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays < 0) return `${Math.abs(diffDays)} days ago`;
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Tomorrow';
  if (diffDays < 7) return `In ${diffDays} days`;
  if (diffDays < 30) return `In ${Math.ceil(diffDays / 7)} weeks`;
  if (diffDays < 365) return `In ${Math.ceil(diffDays / 30)} months`;
  return `In ${Math.ceil(diffDays / 365)} years`;
}

export function getMonthName(month: number): string {
  const names = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
  return names[month - 1] || '';
}

export function getCurrencySymbol(currency = 'INR'): string {
  const code = String(currency || 'INR').toUpperCase();
  const symbols: Record<string, string> = {
    INR: '₹',
    USD: '$',
    EUR: '€',
    GBP: '£',
    SGD: 'S$',
    THB: '฿',
    JPY: '¥',
    AED: 'AED ',
    CAD: 'C$',
  };
  return symbols[code] ?? `${code} `;
}

/** Abbreviate large numbers: 1,500,000 -> ₹15L, 10,000,000 -> ₹1Cr */
export function formatAmount(amount: number, currency = 'INR'): string {
  const symbol = getCurrencySymbol(currency);
  if (isNaN(amount) || amount === undefined || amount === null)
    return `${symbol}0`;
  const sign = amount < 0 ? '-' : '';
  const abs = Math.abs(amount);
  let formatted: string;
  if (abs >= 1_00_00_000) {
    formatted = (abs / 1_00_00_000).toFixed(2).replace(/\.?0+$/, '') + 'Cr';
  } else if (abs >= 1_00_000) {
    formatted = (abs / 1_00_000).toFixed(2).replace(/\.?0+$/, '') + 'L';
  } else if (abs >= 1_000) {
    formatted = (abs / 1_000).toFixed(2).replace(/\.?0+$/, '') + 'K';
  } else {
    formatted = Math.round(abs).toLocaleString('en-IN');
  }
  return `${sign}${symbol}${formatted}`;
}

/** Converts a stringified minor-unit BigInt (paise/cents) into major currency units cleanly. */
export function minorStringToMajor(val?: string | number | null): number {
  if (val === undefined || val === null || val === '') return 0;
  try {
    return Number(BigInt(String(val).split('.')[0] || '0')) / 100;
  } catch {
    const parsed = Number(val);
    return Number.isNaN(parsed) ? 0 : parsed / 100;
  }
}

/** Resolves relative `/uploads/...` API paths to full origin URLs while leaving remote and local URIs intact. */
export function resolveMediaUri(
  uri?: string | null,
  explicitApiUrl?: string,
): string {
  const raw = String(uri || '').trim();
  if (!raw) return '';
  if (
    raw.startsWith('http://') ||
    raw.startsWith('https://') ||
    raw.startsWith('file://') ||
    raw.startsWith('content://') ||
    raw.startsWith('data:')
  ) {
    return raw;
  }
  let baseApi = explicitApiUrl || '';
  if (!baseApi) {
    try {
      const cfg = require('../config').default;
      baseApi = cfg?.API_URL || '';
    } catch {
      baseApi = '';
    }
  }
  const origin = baseApi.replace(/\/api\/v\d+\/?$/i, '').replace(/\/+$/, '');
  if (!origin) return raw;
  return raw.startsWith('/') ? `${origin}${raw}` : `${origin}/${raw}`;
}

/**
 * Exported as safeFormatCurrency to fix missing imports globally.
 * This directly uses the abbreviation logic so all cards in the app truncate large numbers automatically.
 */
export const safeFormatCurrency = formatAmount;
