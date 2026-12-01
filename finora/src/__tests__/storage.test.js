import { beforeEach, describe, expect, it } from 'vitest';
import { readJSON, writeJSON } from '../services/storage';
import {
  buildBackup,
  generateSampleTransactions,
  loadState,
  parseBackup,
  sanitizeBudgets,
  sanitizeTransactions,
  saveTransactions,
} from '../services/financeService';
import { financeReducer } from '../context/financeReducer';
import { STORAGE_KEYS } from '../utils/constants';
import { todayKey } from '../utils/date';
import { applyFilters, INITIAL_FILTERS } from '../hooks/useTransactionFilters';

beforeEach(() => localStorage.clear());

describe('storage', () => {
  it('JSON yazar ve okur', () => {
    expect(writeJSON('k', { a: 1 }).ok).toBe(true);
    expect(readJSON('k', null)).toEqual({ a: 1 });
  });
  it('bozuk veride varsayılana döner', () => {
    localStorage.setItem('k', '{bozuk');
    expect(readJSON('k', 'fallback')).toBe('fallback');
  });
  it('kaydedilen işlemler yeniden yüklemede korunur', () => {
    const list = [{ id: '1', type: 'expense', amount: 10, category: 'market', description: 'a', date: '2026-01-01' }];
    saveTransactions(list);
    const state = loadState();
    expect(state.transactions).toHaveLength(1);
    expect(state.transactions[0].amount).toBe(10);
    expect(state.preferences.currency).toBe('TRY');
  });
  it('geçersiz kayıtları temizler', () => {
    localStorage.setItem(
      STORAGE_KEYS.TRANSACTIONS,
      JSON.stringify([
        { id: '1', type: 'x', amount: 10, date: '2026-01-01' },
        { id: '2', type: 'expense', amount: -1, date: '2026-01-01' },
        { id: '3', type: 'expense', amount: 5, category: 'yok', date: '2026-01-01' },
        { id: '3', type: 'expense', amount: 5, category: 'market', date: '2026-01-01' },
      ]),
    );
    const t = loadState().transactions;
    expect(t).toHaveLength(1);
    expect(t[0].category).toBe('other');
  });
  it('bütçeleri temizler', () => {
    expect(sanitizeBudgets({ '2026-01': { total: 100, categories: { market: 50, bad: 3 } }, nope: {} })).toEqual({
      '2026-01': { total: 100, categories: { market: 50 } },
    });
  });
});

describe('yedekleme', () => {
  it('yedek alınıp geri yüklenebilir', () => {
    const transactions = sanitizeTransactions([{ type: 'income', amount: 5, category: 'salary', date: '2026-01-01', description: 'm' }]);
    const text = buildBackup({ transactions, budgets: {}, preferences: { userName: 'Ada' } });
    const r = parseBackup(text);
    expect(r.ok).toBe(true);
    expect(r.data.transactions).toHaveLength(1);
    expect(r.data.preferences.userName).toBe('Ada');
  });
  it('geçersiz dosyaları reddeder', () => {
    expect(parseBackup('x').ok).toBe(false);
    expect(parseBackup('{"app":"other"}').ok).toBe(false);
  });
});

describe('örnek veri ve reducer', () => {
  const empty = { transactions: [], budgets: {}, preferences: {}, meta: { demoBudgetMonths: [] } };
  it('örnek veri demo olarak işaretlidir ve gelecek tarih içermez', () => {
    const s = generateSampleTransactions(1);
    expect(s.length).toBeGreaterThan(20);
    expect(s.every((t) => t.demo && t.date <= todayKey())).toBe(true);
  });
  it('örnek veriyi kaldırırken kullanıcı verisini korur', () => {
    const user = { id: 'u', type: 'expense', amount: 1, category: 'market', date: '2026-01-01', description: 'u', createdAt: '' };
    let s = financeReducer({ ...empty, transactions: [user] }, {
      type: 'LOAD_SAMPLE',
      transactions: generateSampleTransactions(2),
      month: '2026-11',
      budget: { total: 10, categories: {} },
    });
    expect(s.budgets['2026-11']).toBeTruthy();
    s = financeReducer(s, { type: 'REMOVE_SAMPLE' });
    expect(s.transactions).toEqual([user]);
    expect(s.budgets['2026-11']).toBeUndefined();
  });
  it('CRUD aksiyonları', () => {
    const t = { id: 'a', type: 'expense', amount: 1, category: 'market', date: '2026-01-01', description: 'a', createdAt: '' };
    let s = financeReducer(empty, { type: 'ADD_TX', payload: t });
    s = financeReducer(s, { type: 'UPDATE_TX', payload: { ...t, amount: 9 } });
    expect(s.transactions[0].amount).toBe(9);
    s = financeReducer(s, { type: 'DELETE_TX', id: 'a' });
    expect(s.transactions).toHaveLength(0);
    s = financeReducer(s, { type: 'RESTORE_TX', payload: t });
    expect(s.transactions).toHaveLength(1);
  });
});

describe('filtreler', () => {
  const list = [
    { id: '1', type: 'expense', amount: 100, category: 'market', date: '2026-01-05', description: 'Migros', createdAt: '1' },
    { id: '2', type: 'income', amount: 5000, category: 'salary', date: '2026-01-01', description: 'Maaş', createdAt: '2' },
    { id: '3', type: 'expense', amount: 300, category: 'bills', date: '2026-02-01', description: 'İnternet', createdAt: '3' },
  ];
  it('tür, kategori, arama ve tarih aralığına göre süzer', () => {
    expect(applyFilters(list, { ...INITIAL_FILTERS, type: 'expense' })).toHaveLength(2);
    expect(applyFilters(list, { ...INITIAL_FILTERS, category: 'bills' })[0].id).toBe('3');
    expect(applyFilters(list, { ...INITIAL_FILTERS, search: 'MİGROS' })[0].id).toBe('1');
    expect(applyFilters(list, { ...INITIAL_FILTERS, search: 'fatura' })[0].id).toBe('3');
    expect(applyFilters(list, { ...INITIAL_FILTERS, preset: 'custom', from: '2026-01-02', to: '2026-01-31' })).toHaveLength(1);
    expect(applyFilters(list, { ...INITIAL_FILTERS, sort: 'amount-desc' })[0].id).toBe('2');
  });
});
