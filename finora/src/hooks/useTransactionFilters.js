import { useMemo, useState } from 'react';
import { addDays, currentMonthKey, endOfMonthKey, startOfMonthKey, todayKey, addMonths } from '../utils/date';
import { getCategory } from '../utils/constants';

export const DATE_PRESETS = [
  { id: 'all', label: 'Tüm zamanlar' },
  { id: 'this-month', label: 'Bu ay' },
  { id: 'last-month', label: 'Geçen ay' },
  { id: 'last-30', label: 'Son 30 gün' },
  { id: 'last-90', label: 'Son 90 gün' },
  { id: 'this-year', label: 'Bu yıl' },
  { id: 'custom', label: 'Özel aralık' },
];

export function presetRange(preset) {
  const today = todayKey();
  const m = currentMonthKey();
  switch (preset) {
    case 'this-month':
      return { from: startOfMonthKey(m), to: endOfMonthKey(m) };
    case 'last-month': {
      const lm = addMonths(m, -1);
      return { from: startOfMonthKey(lm), to: endOfMonthKey(lm) };
    }
    case 'last-30':
      return { from: addDays(today, -29), to: today };
    case 'last-90':
      return { from: addDays(today, -89), to: today };
    case 'this-year':
      return { from: `${today.slice(0, 4)}-01-01`, to: `${today.slice(0, 4)}-12-31` };
    default:
      return { from: '', to: '' };
  }
}

export const INITIAL_FILTERS = {
  search: '',
  type: 'all',
  category: 'all',
  preset: 'all',
  from: '',
  to: '',
  sort: 'date-desc',
};

const SORTERS = {
  'date-desc': (a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt),
  'date-asc': (a, b) => a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt),
  'amount-desc': (a, b) => b.amount - a.amount,
  'amount-asc': (a, b) => a.amount - b.amount,
};

const normalize = (s) => s.toLocaleLowerCase('tr-TR');

export function applyFilters(transactions, f) {
  const q = normalize(f.search.trim());
  const range = f.preset === 'custom' ? { from: f.from, to: f.to } : presetRange(f.preset);
  return transactions
    .filter((t) => {
      if (f.type !== 'all' && t.type !== f.type) return false;
      if (f.category !== 'all' && t.category !== f.category) return false;
      if (range.from && t.date < range.from) return false;
      if (range.to && t.date > range.to) return false;
      if (q) {
        const hay = normalize(`${t.description} ${getCategory(t.category).label} ${t.amount}`);
        if (!hay.includes(q)) return false;
      }
      return true;
    })
    .sort(SORTERS[f.sort] ?? SORTERS['date-desc']);
}

export function useTransactionFilters(transactions) {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const filtered = useMemo(() => applyFilters(transactions, filters), [transactions, filters]);
  const update = (patch) => setFilters((f) => ({ ...f, ...patch }));
  const reset = () => setFilters(INITIAL_FILTERS);
  const isFiltered = JSON.stringify(filters) !== JSON.stringify(INITIAL_FILTERS);
  return { filters, update, reset, filtered, isFiltered };
}
