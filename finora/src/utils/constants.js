/**
 * Uygulama genelinde kullanılan sabitler.
 * Kategori ikonları `components/ui/CategoryIcon.jsx` içinde eşlenir.
 */

export const TRANSACTION_TYPES = {
  INCOME: 'income',
  EXPENSE: 'expense',
};

export const TYPE_LABELS = {
  income: 'Gelir',
  expense: 'Gider',
};

/** Gider kategorileri (bütçelendirilebilir) */
export const EXPENSE_CATEGORIES = [
  { id: 'market', label: 'Market', color: '#338ced', icon: 'ShoppingCart' },
  { id: 'transport', label: 'Ulaşım', color: '#e76624', icon: 'Bus' },
  { id: 'education', label: 'Eğitim', color: '#00a888', icon: 'GraduationCap' },
  { id: 'health', label: 'Sağlık', color: '#d28e05', icon: 'HeartPulse' },
  { id: 'entertainment', label: 'Eğlence', color: '#e24d8b', icon: 'Clapperboard' },
  { id: 'shopping', label: 'Alışveriş', color: '#0aac23', icon: 'ShoppingBag' },
  { id: 'bills', label: 'Faturalar', color: '#9887ef', icon: 'Receipt' },
  { id: 'other', label: 'Diğer', color: '#eb6263', icon: 'CircleEllipsis' },
];

/** Gelir kategorileri */
export const INCOME_CATEGORIES = [
  { id: 'salary', label: 'Maaş', color: '#338ced', icon: 'Briefcase' },
  { id: 'freelance', label: 'Ek Gelir', color: '#e76624', icon: 'Laptop' },
  { id: 'investment', label: 'Yatırım', color: '#00a888', icon: 'TrendingUp' },
  { id: 'other-income', label: 'Diğer', color: '#d28e05', icon: 'CircleEllipsis' },
];

export const ALL_CATEGORIES = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];

const CATEGORY_MAP = Object.fromEntries(ALL_CATEGORIES.map((c) => [c.id, c]));

export function getCategory(id) {
  return CATEGORY_MAP[id] ?? { id, label: 'Bilinmeyen', color: '#64748b', icon: 'CircleEllipsis' };
}

export function getCategoriesByType(type) {
  return type === TRANSACTION_TYPES.INCOME ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
}

/** Grafik seri renkleri (renk körlüğü için doğrulandı) */
export const SERIES_COLORS = {
  income: '#14b8a6',
  expense: '#f43f5e',
  net: '#8b5cf6',
};

export const CURRENCIES = [
  { code: 'TRY', label: 'Türk Lirası (₺)' },
  { code: 'USD', label: 'ABD Doları ($)' },
  { code: 'EUR', label: 'Euro (€)' },
  { code: 'GBP', label: 'İngiliz Sterlini (£)' },
];

export const DEFAULT_PREFERENCES = {
  userName: 'Kullanıcı',
  email: '',
  currency: 'TRY',
  theme: 'dark',
  budgetWarningThreshold: 80, // yüzde
};

/** Validasyon sınırları */
export const LIMITS = {
  MAX_AMOUNT: 100_000_000,
  MAX_DESCRIPTION: 120,
  MIN_DATE: '2000-01-01',
  MAX_NAME: 40,
};

export const STORAGE_KEYS = {
  TRANSACTIONS: 'finora:transactions',
  BUDGETS: 'finora:budgets',
  PREFERENCES: 'finora:preferences',
  META: 'finora:meta',
};

export const STORAGE_VERSION = 1;
