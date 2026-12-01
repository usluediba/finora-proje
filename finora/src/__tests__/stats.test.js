import { describe, expect, it } from 'vitest';
import { budgetAlerts, budgetStatus, categoryBreakdown, monthlySeries, savingsRate, totals } from '../utils/stats';
import { addMonths, lastMonths } from '../utils/date';

const tx = (type, amount, category, date) => ({ id: `${type}${amount}${date}`, type, amount, category, date, description: 'x', createdAt: '' });

const data = [
  tx('income', 10000, 'salary', '2026-03-01'),
  tx('expense', 2000, 'market', '2026-03-05'),
  tx('expense', 1000, 'bills', '2026-03-10'),
  tx('expense', 500, 'market', '2026-02-10'),
  tx('income', 3000, 'freelance', '2026-02-20'),
];

describe('stats', () => {
  it('toplamları hesaplar', () => {
    expect(totals(data)).toEqual({ income: 13000, expense: 3500, balance: 9500 });
  });
  it('tasarruf oranı geliri yoksa null döner', () => {
    expect(savingsRate(0, 100)).toBeNull();
    expect(savingsRate(10000, 3000)).toBe(70);
  });
  it('aylık seriyi üretir (boş aylar sıfır)', () => {
    const s = monthlySeries(data, ['2026-01', '2026-02', '2026-03']);
    expect(s.map((m) => m.income)).toEqual([0, 3000, 10000]);
    expect(s.map((m) => m.expense)).toEqual([0, 500, 3000]);
    expect(s[0].savingsRate).toBeNull();
    expect(s[2].net).toBe(7000);
  });
  it('kategori dağılımını büyükten küçüğe sıralar', () => {
    const c = categoryBreakdown(data);
    expect(c[0]).toMatchObject({ id: 'market', value: 2500 });
    expect(c.reduce((s, x) => s + x.percent, 0)).toBeCloseTo(100, 0);
  });
  it('bütçe durumu ve aşım uyarıları', () => {
    const b = { total: 2800, categories: { market: 1500, bills: 1200 } };
    const st = budgetStatus(b, data, '2026-03', 80);
    expect(st.spent).toBe(3000);
    expect(st.remaining).toBe(-200);
    expect(st.status).toBe('exceeded');
    const market = st.categories.find((c) => c.id === 'market');
    expect(market.status).toBe('exceeded');
    const bills = st.categories.find((c) => c.id === 'bills');
    expect(bills.status).toBe('warning'); // 1000/1200 = %83
    const alerts = budgetAlerts(st, (v) => String(v));
    expect(alerts.map((a) => a.id)).toEqual(['total', 'market', 'bills']);
  });
  it('bütçe yoksa durum "none"', () => {
    expect(budgetStatus(undefined, data, '2026-03').status).toBe('none');
  });
});

describe('date', () => {
  it('ay ekleme ve son aylar', () => {
    expect(addMonths('2026-01', -1)).toBe('2025-12');
    expect(addMonths('2026-12', 1)).toBe('2027-01');
    expect(lastMonths(3, '2026-02')).toEqual(['2025-12', '2026-01', '2026-02']);
  });
});
