import { useMemo, useState } from 'react';
import { BarChart3, LineChart, PieChart, Scale, Table2, TrendingDown, TrendingUp } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import Segmented from '../components/ui/Segmented';
import Button from '../components/ui/Button';
import { Card, CardBody, CardHeader } from '../components/ui/Card';
import EmptyState from '../components/ui/EmptyState';
import MonthlyBarChart from '../components/charts/MonthlyBarChart';
import CategoryPieChart from '../components/charts/CategoryPieChart';
import ComparisonChart from '../components/charts/ComparisonChart';
import SavingsRateChart from '../components/charts/SavingsRateChart';
import { useFinance } from '../hooks/useFinance';
import { useUI } from '../hooks/useUI';
import { categoryBreakdown, monthlySeries, savingsRate } from '../utils/stats';
import { currentMonthKey, lastMonths, toMonthKey } from '../utils/date';
import { formatPercent } from '../utils/format';
import { SERIES_COLORS } from '../utils/constants';

const PERIODS = [
  { value: 3, label: '3 ay' },
  { value: 6, label: '6 ay' },
  { value: 12, label: '12 ay' },
];

function Tile({ label, value, sub, tone = 'text-fg' }) {
  return (
    <div className="card p-5">
      <p className="text-xs font-medium text-muted">{label}</p>
      <p className={`mt-2 text-xl font-bold tabular-nums ${tone}`}>{value}</p>
      {sub && <p className="mt-1 text-xs text-muted">{sub}</p>}
    </div>
  );
}

export default function Statistics() {
  const { transactions, fmt } = useFinance();
  const { openCreate } = useUI();
  const [period, setPeriod] = useState(6);

  const data = useMemo(() => {
    const months = lastMonths(period, currentMonthKey());
    const inPeriod = transactions.filter((t) => months.includes(toMonthKey(t.date)));
    const series = monthlySeries(transactions, months);
    const income = series.reduce((s, m) => s + m.income, 0);
    const expense = series.reduce((s, m) => s + m.expense, 0);
    const activeMonths = series.filter((m) => m.income || m.expense).length;
    return {
      series,
      count: inPeriod.length,
      income,
      expense,
      rate: savingsRate(income, expense),
      avgExpense: activeMonths ? expense / activeMonths : 0,
      categories: categoryBreakdown(inPeriod, 'expense'),
      incomeCategories: categoryBreakdown(inPeriod, 'income'),
    };
  }, [transactions, period]);

  const header = (
    <PageHeader
      title="İstatistikler"
      description="Tüm grafikler yalnızca kaydettiğiniz işlemlerden hesaplanır."
      actions={<Segmented label="Dönem" options={PERIODS} value={period} onChange={setPeriod} />}
    />
  );

  if (data.count === 0) {
    return (
      <>
        {header}
        <Card>
          <EmptyState
            icon={BarChart3}
            title={`Son ${period} ayda işlem yok`}
            description="İstatistikler oluşturmak için gelir veya gider ekleyin ya da daha uzun bir dönem seçin."
            action={<Button onClick={() => openCreate('expense')}>İşlem ekle</Button>}
          />
        </Card>
      </>
    );
  }

  const { series, income, expense, rate, avgExpense, categories, incomeCategories } = data;

  return (
    <>
      {header}
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Tile label="Dönem geliri" value={fmt(income)} tone="text-teal-400" sub={`${data.count} işlem`} />
          <Tile label="Dönem gideri" value={fmt(expense)} tone="text-rose-400" sub={`Aylık ort. ${fmt(avgExpense)}`} />
          <Tile label="Net tasarruf" value={fmt(income - expense)} tone={income - expense < 0 ? 'text-rose-400' : 'text-fg'} />
          <Tile
            label="Tasarruf oranı"
            value={rate == null ? '—' : formatPercent(rate)}
            tone="text-brand-400"
            sub={rate == null ? 'Dönemde gelir yok' : 'Net tasarruf / toplam gelir'}
          />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader icon={TrendingUp} title="Aylık gelir" subtitle={`Son ${period} ay`} />
            <CardBody>
              <MonthlyBarChart data={series} dataKey="income" name="Gelir" color={SERIES_COLORS.income} />
            </CardBody>
          </Card>
          <Card>
            <CardHeader icon={TrendingDown} title="Aylık gider" subtitle={`Son ${period} ay`} />
            <CardBody>
              <MonthlyBarChart data={series} dataKey="expense" name="Gider" color={SERIES_COLORS.expense} />
            </CardBody>
          </Card>
        </div>

        <Card>
          <CardHeader icon={Scale} title="Gelir – gider karşılaştırması" subtitle="Aylık gelir, gider ve net fark" />
          <CardBody>
            <ComparisonChart data={series} />
          </CardBody>
        </Card>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
          <Card className="lg:col-span-3">
            <CardHeader icon={PieChart} title="Kategori bazlı harcama" subtitle={`Son ${period} ay`} />
            <CardBody>
              {categories.length ? (
                <CategoryPieChart data={categories} layout="side" height={240} />
              ) : (
                <EmptyState compact title="Bu dönemde gider yok" />
              )}
            </CardBody>
          </Card>
          <Card className="lg:col-span-2">
            <CardHeader icon={LineChart} title="Tasarruf oranı" subtitle="Aylık (net / gelir)" />
            <CardBody>
              <SavingsRateChart data={series} height={220} />
              <p className="mt-3 text-[11px] text-muted">Gelir kaydı olmayan aylarda oran hesaplanamaz ve çizgide gösterilmez.</p>
            </CardBody>
          </Card>
        </div>

        {incomeCategories.length > 0 && (
          <Card>
            <CardHeader icon={PieChart} title="Gelir kaynakları" subtitle={`Son ${period} ay`} />
            <CardBody>
              <CategoryPieChart data={incomeCategories} layout="side" height={200} centerLabel="Toplam gelir" />
            </CardBody>
          </Card>
        )}

        <Card>
          <CardHeader icon={Table2} title="Aylık özet tablosu" subtitle="Grafiklerdeki değerlerin tablo görünümü" />
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[520px] text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs text-muted">
                  <th className="px-5 py-3 font-medium">Ay</th>
                  <th className="px-3 py-3 text-right font-medium">Gelir</th>
                  <th className="px-3 py-3 text-right font-medium">Gider</th>
                  <th className="px-3 py-3 text-right font-medium">Net</th>
                  <th className="px-5 py-3 text-right font-medium">Tasarruf oranı</th>
                </tr>
              </thead>
              <tbody>
                {[...series].reverse().map((m) => (
                  <tr key={m.month} className="border-b border-line/60 last:border-0">
                    <td className="px-5 py-3 capitalize text-fg">{m.fullLabel}</td>
                    <td className="px-3 py-3 text-right tabular-nums text-fg">{fmt(m.income)}</td>
                    <td className="px-3 py-3 text-right tabular-nums text-fg">{fmt(m.expense)}</td>
                    <td className={`px-3 py-3 text-right font-medium tabular-nums ${m.net < 0 ? 'text-rose-400' : 'text-fg'}`}>
                      {fmt(m.net)}
                    </td>
                    <td className="px-5 py-3 text-right tabular-nums text-muted">
                      {m.savingsRate == null ? '—' : formatPercent(m.savingsRate)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </>
  );
}
