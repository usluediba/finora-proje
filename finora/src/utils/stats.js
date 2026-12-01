/**
 * Saf (yan etkisiz) hesaplama fonksiyonları.
 * Tüm grafikler ve kartlar yalnızca kullanıcının kayıtlı işlemlerinden beslenir.
 */
import { EXPENSE_CATEGORIES, getCategory } from './constants';
import { formatMonth } from './format';
import { toMonthKey } from './date';

const round2 = (n) => Math.round(n * 100) / 100;

export function totals(transactions) {
  let income = 0;
  let expense = 0;
  for (const t of transactions) {
    if (t.type === 'income') income += t.amount;
    else if (t.type === 'expense') expense += t.amount;
  }
  return { income: round2(income), expense: round2(expense), balance: round2(income - expense) };
}

export function filterByMonth(transactions, monthKey) {
  return transactions.filter((t) => toMonthKey(t.date) === monthKey);
}

/** Gelir yoksa oran hesaplanamaz → null */
export function savingsRate(income, expense) {
  if (!income) return null;
  return round2(((income - expense) / income) * 100);
}

/** Verilen ay anahtarları için aylık gelir/gider/net/tasarruf oranı serisi */
export function monthlySeries(transactions, monthKeys) {
  const buckets = Object.fromEntries(monthKeys.map((m) => [m, { income: 0, expense: 0 }]));
  for (const t of transactions) {
    const b = buckets[toMonthKey(t.date)];
    if (!b) continue;
    if (t.type === 'income') b.income += t.amount;
    else b.expense += t.amount;
  }
  return monthKeys.map((m) => {
    const income = round2(buckets[m].income);
    const expense = round2(buckets[m].expense);
    return {
      month: m,
      label: formatMonth(m, 'short'),
      fullLabel: formatMonth(m, 'long'),
      income,
      expense,
      net: round2(income - expense),
      savingsRate: savingsRate(income, expense),
    };
  });
}

/** Kategori bazlı dağılım (varsayılan: giderler), büyükten küçüğe */
export function categoryBreakdown(transactions, type = 'expense') {
  const map = new Map();
  let total = 0;
  for (const t of transactions) {
    if (t.type !== type) continue;
    map.set(t.category, (map.get(t.category) ?? 0) + t.amount);
    total += t.amount;
  }
  return [...map.entries()]
    .map(([id, value]) => {
      const c = getCategory(id);
      return {
        id,
        label: c.label,
        color: c.color,
        value: round2(value),
        percent: total ? round2((value / total) * 100) : 0,
      };
    })
    .sort((a, b) => b.value - a.value);
}

function statusFor(spent, limit, threshold) {
  if (!limit) return 'none';
  const pct = (spent / limit) * 100;
  if (pct > 100) return 'exceeded';
  if (pct >= threshold) return 'warning';
  return 'ok';
}

/**
 * Bir ay için bütçe durumu.
 * @param {{ total?: number, categories?: Record<string, number> } | undefined} budget
 */
export function budgetStatus(budget, transactions, monthKey, threshold = 80) {
  const monthTx = filterByMonth(transactions, monthKey).filter((t) => t.type === 'expense');
  const spentByCat = {};
  let spent = 0;
  for (const t of monthTx) {
    spentByCat[t.category] = (spentByCat[t.category] ?? 0) + t.amount;
    spent += t.amount;
  }
  const total = budget?.total ?? 0;
  const categories = EXPENSE_CATEGORIES.map((c) => {
    const limit = budget?.categories?.[c.id] ?? 0;
    const catSpent = round2(spentByCat[c.id] ?? 0);
    return {
      id: c.id,
      label: c.label,
      color: c.color,
      limit,
      spent: catSpent,
      remaining: round2(limit - catSpent),
      percent: limit ? round2((catSpent / limit) * 100) : null,
      status: statusFor(catSpent, limit, threshold),
    };
  });
  const allocated = round2(categories.reduce((s, c) => s + c.limit, 0));
  spent = round2(spent);
  return {
    monthKey,
    total,
    spent,
    remaining: round2(total - spent),
    percent: total ? round2((spent / total) * 100) : null,
    status: statusFor(spent, total, threshold),
    allocated,
    unallocated: round2(total - allocated),
    categories,
  };
}

/** Bütçe durumundan kullanıcıya gösterilecek uyarı listesi üretir */
export function budgetAlerts(status, currencyFormat) {
  const alerts = [];
  if (status.status === 'exceeded') {
    alerts.push({
      id: 'total',
      level: 'danger',
      title: 'Aylık bütçe aşıldı',
      message: `Toplam bütçeyi ${currencyFormat(Math.abs(status.remaining))} aştınız.`,
    });
  } else if (status.status === 'warning') {
    alerts.push({
      id: 'total',
      level: 'warning',
      title: 'Aylık bütçe sınırına yaklaşıldı',
      message: `Bütçenin %${Math.round(status.percent)} kadarı kullanıldı.`,
    });
  }
  for (const c of status.categories) {
    if (c.status === 'exceeded') {
      alerts.push({
        id: c.id,
        level: 'danger',
        title: `${c.label} bütçesi aşıldı`,
        message: `Limit ${currencyFormat(Math.abs(c.remaining))} aşıldı.`,
      });
    } else if (c.status === 'warning') {
      alerts.push({
        id: c.id,
        level: 'warning',
        title: `${c.label} bütçesi dolmak üzere`,
        message: `Limitin %${Math.round(c.percent)} kadarı kullanıldı.`,
      });
    }
  }
  return alerts;
}
