import { parseDateKey } from './date';

const currencyFormatters = new Map();

function getCurrencyFormatter(currency, compact) {
  const key = `${currency}-${compact}`;
  if (!currencyFormatters.has(key)) {
    currencyFormatters.set(
      key,
      new Intl.NumberFormat('tr-TR', {
        style: 'currency',
        currency,
        notation: compact ? 'compact' : 'standard',
        maximumFractionDigits: compact ? 1 : 2,
        minimumFractionDigits: compact ? 0 : 2,
      }),
    );
  }
  return currencyFormatters.get(key);
}

export function formatCurrency(value, currency = 'TRY', { compact = false } = {}) {
  const n = Number.isFinite(value) ? value : 0;
  return getCurrencyFormatter(currency, compact).format(n);
}

export function formatPercent(value, digits = 1) {
  if (!Number.isFinite(value)) return '—';
  return `%${value.toLocaleString('tr-TR', { maximumFractionDigits: digits, minimumFractionDigits: 0 })}`;
}

export function formatDate(dateKey, options = { day: '2-digit', month: 'short', year: 'numeric' }) {
  if (!dateKey) return '';
  return parseDateKey(dateKey).toLocaleDateString('tr-TR', options);
}

export function formatMonth(monthKey, style = 'short') {
  const d = parseDateKey(`${monthKey}-01`);
  return d.toLocaleDateString('tr-TR', style === 'short' ? { month: 'short' } : { month: 'long', year: 'numeric' });
}

/** "1.250,50" veya "1250.5" gibi kullanıcı girişini sayıya çevirir */
export function parseAmount(input) {
  if (typeof input === 'number') return input;
  if (typeof input !== 'string') return NaN;
  let s = input.trim().replace(/\s|₺/g, '');
  if (!s) return NaN;
  if (s.includes(',')) {
    // Türkçe biçim: nokta binlik ayırıcı, virgül ondalık
    s = s.replace(/\./g, '').replace(',', '.');
  }
  if (!/^-?\d+(\.\d+)?$/.test(s)) return NaN;
  return Number(s);
}

export function initials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'K';
  return parts
    .slice(0, 2)
    .map((p) => p[0].toLocaleUpperCase('tr-TR'))
    .join('');
}
