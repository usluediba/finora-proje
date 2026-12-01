/**
 * Finans verisinin kalıcı hale getirilmesi, temizlenmesi, yedeklenmesi.
 *
 * Veri yapıları (localStorage):
 *  finora:transactions  -> Transaction[]
 *    { id, type: 'income'|'expense', amount: number, category: string,
 *      description: string, date: 'YYYY-MM-DD', createdAt: ISO, updatedAt: ISO, demo?: true }
 *  finora:budgets       -> { [monthKey 'YYYY-MM']: { total: number, categories: { [catId]: number } } }
 *  finora:preferences   -> { userName, email, currency, theme, budgetWarningThreshold }
 *  finora:meta          -> { version, demoBudgetMonths?: string[] }
 */
import {
  CURRENCIES,
  DEFAULT_PREFERENCES,
  EXPENSE_CATEGORIES,
  STORAGE_KEYS,
  STORAGE_VERSION,
  getCategoriesByType,
} from '../utils/constants';
import { addMonths, currentMonthKey, daysInMonth, isValidDateKey, todayKey } from '../utils/date';
import { readJSON, removeKey, writeJSON } from './storage';

export function createId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `tx_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

/* ---------- Temizleme (sanitize) ---------- */

export function sanitizeTransaction(t) {
  if (!t || typeof t !== 'object') return null;
  if (t.type !== 'income' && t.type !== 'expense') return null;
  const amount = Number(t.amount);
  if (!Number.isFinite(amount) || amount <= 0) return null;
  if (!isValidDateKey(t.date)) return null;
  const validCats = getCategoriesByType(t.type).map((c) => c.id);
  const category = validCats.includes(t.category) ? t.category : t.type === 'income' ? 'other-income' : 'other';
  const now = new Date().toISOString();
  const clean = {
    id: typeof t.id === 'string' && t.id ? t.id : createId(),
    type: t.type,
    amount: Math.round(amount * 100) / 100,
    category,
    description: String(t.description ?? '').trim().slice(0, 120) || '—',
    date: t.date,
    createdAt: typeof t.createdAt === 'string' ? t.createdAt : now,
    updatedAt: typeof t.updatedAt === 'string' ? t.updatedAt : now,
  };
  if (t.demo) clean.demo = true;
  return clean;
}

export function sanitizeTransactions(list) {
  if (!Array.isArray(list)) return [];
  const seen = new Set();
  const out = [];
  for (const raw of list) {
    const t = sanitizeTransaction(raw);
    if (!t || seen.has(t.id)) continue;
    seen.add(t.id);
    out.push(t);
  }
  return out;
}

export function sanitizeBudgets(obj) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return {};
  const out = {};
  const catIds = EXPENSE_CATEGORIES.map((c) => c.id);
  for (const [month, b] of Object.entries(obj)) {
    if (!/^\d{4}-\d{2}$/.test(month) || !b || typeof b !== 'object') continue;
    const total = Number(b.total);
    const categories = {};
    for (const id of catIds) {
      const v = Number(b.categories?.[id]);
      if (Number.isFinite(v) && v > 0) categories[id] = Math.round(v * 100) / 100;
    }
    out[month] = { total: Number.isFinite(total) && total > 0 ? Math.round(total * 100) / 100 : 0, categories };
  }
  return out;
}

export function sanitizePreferences(p) {
  const base = { ...DEFAULT_PREFERENCES };
  if (!p || typeof p !== 'object') return base;
  if (typeof p.userName === 'string' && p.userName.trim()) base.userName = p.userName.trim().slice(0, 40);
  if (typeof p.email === 'string') base.email = p.email.trim().slice(0, 120);
  if (CURRENCIES.some((c) => c.code === p.currency)) base.currency = p.currency;
  if (p.theme === 'light' || p.theme === 'dark') base.theme = p.theme;
  const th = Number(p.budgetWarningThreshold);
  if (Number.isFinite(th) && th >= 50 && th <= 100) base.budgetWarningThreshold = th;
  return base;
}

/* ---------- Yükle / kaydet ---------- */

export function loadState() {
  const meta = readJSON(STORAGE_KEYS.META, null);
  const state = {
    transactions: sanitizeTransactions(readJSON(STORAGE_KEYS.TRANSACTIONS, [])),
    budgets: sanitizeBudgets(readJSON(STORAGE_KEYS.BUDGETS, {})),
    preferences: sanitizePreferences(readJSON(STORAGE_KEYS.PREFERENCES, null)),
    meta: { version: STORAGE_VERSION, demoBudgetMonths: [], ...(meta && typeof meta === 'object' ? meta : {}) },
  };
  return state;
}

export const saveTransactions = (list) => writeJSON(STORAGE_KEYS.TRANSACTIONS, list);
export const saveBudgets = (b) => writeJSON(STORAGE_KEYS.BUDGETS, b);
export const savePreferences = (p) => writeJSON(STORAGE_KEYS.PREFERENCES, p);
export const saveMeta = (m) => writeJSON(STORAGE_KEYS.META, m);

export function clearAll() {
  Object.values(STORAGE_KEYS).forEach(removeKey);
}

/* ---------- Yedekleme ---------- */

export function buildBackup({ transactions, budgets, preferences }) {
  return JSON.stringify(
    {
      app: 'finora',
      version: STORAGE_VERSION,
      exportedAt: new Date().toISOString(),
      data: { transactions, budgets, preferences },
    },
    null,
    2,
  );
}

/** @returns {{ ok: true, data } | { ok: false, error: string }} */
export function parseBackup(text) {
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    return { ok: false, error: 'Dosya geçerli bir JSON değil.' };
  }
  if (!json || json.app !== 'finora' || !json.data) {
    return { ok: false, error: 'Bu dosya bir FINORA yedeği değil.' };
  }
  const transactions = sanitizeTransactions(json.data.transactions);
  return {
    ok: true,
    data: {
      transactions,
      budgets: sanitizeBudgets(json.data.budgets),
      preferences: sanitizePreferences(json.data.preferences),
    },
  };
}

/* ---------- Örnek veri (açıkça "demo" olarak işaretlenir) ---------- */

function seededRandom(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/**
 * Son 6 ay için örnek işlemler üretir. Tüm kayıtlar `demo: true` taşır ve
 * arayüzde "Örnek veri" olarak etiketlenir; tek tıkla kaldırılabilir.
 */
export function generateSampleTransactions(seed = 42) {
  const rnd = seededRandom(seed);
  const today = todayKey();
  const end = currentMonthKey();
  const list = [];
  const push = (type, category, description, amount, month, day) => {
    const d = Math.min(day, daysInMonth(month));
    const date = `${month}-${String(d).padStart(2, '0')}`;
    if (date > today) return;
    list.push(
      sanitizeTransaction({ id: createId(), type, category, description, amount: Math.round(amount), date, demo: true }),
    );
  };
  for (let i = 5; i >= 0; i--) {
    const m = addMonths(end, -i);
    push('income', 'salary', 'Maaş', 42000, m, 1);
    if (rnd() > 0.4) push('income', 'freelance', 'Serbest proje ödemesi', 4000 + rnd() * 6000, m, 15);
    if (rnd() > 0.6) push('income', 'investment', 'Fon getirisi', 800 + rnd() * 1500, m, 20);
    push('expense', 'bills', 'Kira', 15000, m, 2);
    push('expense', 'bills', 'Elektrik & su faturası', 900 + rnd() * 700, m, 8);
    push('expense', 'bills', 'İnternet & telefon', 650, m, 10);
    for (let w = 0; w < 4; w++) push('expense', 'market', 'Haftalık market alışverişi', 1200 + rnd() * 900, m, 3 + w * 7);
    push('expense', 'transport', 'Toplu taşıma kartı', 1300, m, 4);
    if (rnd() > 0.3) push('expense', 'transport', 'Yakıt', 1500 + rnd() * 1200, m, 18);
    if (rnd() > 0.5) push('expense', 'education', 'Online kurs', 600 + rnd() * 900, m, 12);
    if (rnd() > 0.6) push('expense', 'health', 'Eczane', 300 + rnd() * 700, m, 14);
    push('expense', 'entertainment', 'Sinema & yemek', 800 + rnd() * 1500, m, 22);
    if (rnd() > 0.3) push('expense', 'shopping', 'Giyim alışverişi', 1000 + rnd() * 3000, m, 25);
    if (rnd() > 0.7) push('expense', 'other', 'Hediye', 500 + rnd() * 1000, m, 27);
  }
  return list.filter(Boolean);
}

export function generateSampleBudget() {
  return {
    total: 32000,
    categories: { market: 6000, transport: 3000, bills: 17500, entertainment: 1500, shopping: 2500 },
  };
}
