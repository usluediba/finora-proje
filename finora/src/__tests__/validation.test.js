import { describe, expect, it } from 'vitest';
import { validateBudgetAmount, validatePreferences, validateTransaction } from '../utils/validation';
import { parseAmount } from '../utils/format';
import { addDays, todayKey } from '../utils/date';

const base = { type: 'expense', amount: '150,50', category: 'market', description: 'Market', date: '2026-01-10' };

describe('parseAmount', () => {
  it('Türkçe ve noktalı biçimleri ayrıştırır', () => {
    expect(parseAmount('1.250,50')).toBe(1250.5);
    expect(parseAmount('1250.5')).toBe(1250.5);
    expect(parseAmount('42')).toBe(42);
    expect(Number.isNaN(parseAmount('abc'))).toBe(true);
    expect(Number.isNaN(parseAmount(''))).toBe(true);
  });
});

describe('validateTransaction', () => {
  it('geçerli işlemi kabul eder', () => {
    const r = validateTransaction(base);
    expect(r.valid).toBe(true);
    expect(r.values.amount).toBe(150.5);
  });
  it('boş alanları reddeder', () => {
    const r = validateTransaction({ type: 'expense', amount: '', category: '', description: ' ', date: '' });
    expect(Object.keys(r.errors).sort()).toEqual(['amount', 'category', 'date', 'description']);
  });
  it('sıfır, negatif ve çok ondalıklı tutarı reddeder', () => {
    expect(validateTransaction({ ...base, amount: '0' }).errors.amount).toBeTruthy();
    expect(validateTransaction({ ...base, amount: '-5' }).errors.amount).toBeTruthy();
    expect(validateTransaction({ ...base, amount: '1,234' }).errors.amount).toBeTruthy();
  });
  it('türe uymayan kategoriyi reddeder', () => {
    expect(validateTransaction({ ...base, type: 'income', category: 'market' }).errors.category).toBeTruthy();
    expect(validateTransaction({ ...base, type: 'income', category: 'salary' }).valid).toBe(true);
  });
  it('geçersiz ve çok ileri tarihleri reddeder', () => {
    expect(validateTransaction({ ...base, date: '2026-02-30' }).errors.date).toBeTruthy();
    expect(validateTransaction({ ...base, date: addDays(todayKey(), 400) }).errors.date).toBeTruthy();
    expect(validateTransaction({ ...base, date: '1999-12-31' }).errors.date).toBeTruthy();
  });
  it('uzun açıklamayı reddeder', () => {
    expect(validateTransaction({ ...base, description: 'x'.repeat(121) }).errors.description).toBeTruthy();
  });
});

describe('validateBudgetAmount / validatePreferences', () => {
  it('bütçe tutarlarını doğrular', () => {
    expect(validateBudgetAmount('').value).toBe(0);
    expect(validateBudgetAmount('', { required: true }).valid).toBe(false);
    expect(validateBudgetAmount('-1').valid).toBe(false);
    expect(validateBudgetAmount('30.000,00').value).toBe(30000);
  });
  it('tercihleri doğrular', () => {
    expect(validatePreferences({ userName: 'Ada', email: '', budgetWarningThreshold: 80 }).valid).toBe(true);
    expect(validatePreferences({ userName: '', email: 'x', budgetWarningThreshold: 20 }).errors).toHaveProperty('email');
  });
});
