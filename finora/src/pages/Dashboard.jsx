import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BarChart3, PieChart, PiggyBank, Receipt, TrendingDown, TrendingUp, Wallet } from 'lucide-react';
import { Card, CardBody, CardHeader } from '../components/ui/Card';
import EmptyState from '../components/ui/EmptyState';
import StatCard from '../components/dashboard/StatCard';
import { ACCENTS } from '../components/dashboard/accents';
import WelcomeCard from '../components/dashboard/WelcomeCard';
import IncomeExpenseChart from '../components/charts/IncomeExpenseChart';
import CategoryPieChart from '../components/charts/CategoryPieChart';
import TransactionTable from '../components/transactions/TransactionTable';
import BudgetAlerts from '../components/budget/BudgetAlerts';
import { useFinance } from '../hooks/useFinance';
import { useBudgetStatus } from '../hooks/useBudgetStatus';
import { categoryBreakdown, filterByMonth, monthlySeries, savingsRate, totals } from '../utils/stats';
import { addMonths, currentMonthKey, lastMonths } from '../utils/date';
import { formatMonth, formatPercent } from '../utils/format';

/** Geçen aya göre yüzde değişim; geçen ay 0 ise karşılaştırma anlamsızdır */
const pctChange = (now, prev) => (prev ? ((now - prev) / Math.abs(prev)) * 100 : null);

export default function Dashboard() {
  const { transactions, fmt } = useFinance();
  const { alerts } = useBudgetStatus();
  const month = currentMonthKey();

  const data = useMemo(() => {
    const all = totals(transactions);
    const thisMonth = totals(filterByMonth(transactions, month));
    const prevMonth = totals(filterByMonth(transactions, addMonths(month, -1)));
    const series = monthlySeries(transactions, lastMonths(6, month));
    const categories = categoryBreakdown(filterByMonth(transactions, month), 'expense');
    const recent = [...transactions]
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
      .slice(0, 6);
    return { all, thisMonth, prevMonth, series, categories, recent };
  }, [transactions, month]);

  if (transactions.length === 0) {
    return (
      <div className="space-y-6">
        <WelcomeCard />
        <BudgetAlerts alerts={alerts} />
      </div>
    );
  }

  const { all, thisMonth, prevMonth, series, categories, recent } = data;
  const rate = savingsRate(thisMonth.income, thisMonth.expense);
  const hasSeries = series.some((s) => s.income || s.expense);

  return (
    <div className="space-y-6">
      <BudgetAlerts alerts={alerts} max={2} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Toplam Bakiye"
          value={fmt(all.balance)}
          icon={Wallet}
          accent={ACCENTS.brand}
          footer={`${transactions.length} işlemden hesaplandı`}
        />
        <StatCard
          title="Toplam Gelir · Bu ay"
          value={fmt(thisMonth.income)}
          icon={TrendingUp}
          accent={ACCENTS.income}
          change={pctChange(thisMonth.income, prevMonth.income)}
          footer={prevMonth.income ? 'geçen aya göre' : `Tüm zamanlar: ${fmt(all.income, { compact: true })}`}
        />
        <StatCard
          title="Toplam Gider · Bu ay"
          value={fmt(thisMonth.expense)}
          icon={TrendingDown}
          accent={ACCENTS.expense}
          positiveIsGood={false}
          change={pctChange(thisMonth.expense, prevMonth.expense)}
          footer={prevMonth.expense ? 'geçen aya göre' : `Tüm zamanlar: ${fmt(all.expense, { compact: true })}`}
        />
        <StatCard
          title="Aylık Tasarruf"
          value={fmt(thisMonth.balance)}
          icon={PiggyBank}
          accent={ACCENTS.savings}
          footer={rate == null ? 'Bu ay gelir kaydı yok' : `Tasarruf oranı ${formatPercent(rate)}`}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader
            icon={BarChart3}
            title="Gelir – Gider Grafiği"
            subtitle="Son 6 ay"
            action={
              <Link to="/istatistikler" className="text-xs font-semibold text-brand-400 hover:text-brand-300">
                Detaylı istatistik →
              </Link>
            }
          />
          <CardBody>
            {hasSeries ? (
              <IncomeExpenseChart data={series} />
            ) : (
              <EmptyState compact icon={BarChart3} title="Son 6 ayda işlem yok" description="Bu döneme ait işlem ekledikçe grafik oluşur." />
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader icon={PieChart} title="Harcama Kategorileri" subtitle={formatMonth(month, 'long')} />
          <CardBody>
            {categories.length ? (
              <CategoryPieChart data={categories} />
            ) : (
              <EmptyState compact icon={PieChart} title="Bu ay gider yok" description="Gider ekledikçe kategori dağılımı burada görünür." />
            )}
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader
          icon={Receipt}
          title="Son İşlemler"
          subtitle="En son eklenen 6 işlem"
          action={
            <Link
              to="/islemler"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-400 hover:text-brand-300"
            >
              Tümünü gör <ArrowRight className="size-3.5" />
            </Link>
          }
        />
        <div className="mt-3">
          <TransactionTable transactions={recent} />
        </div>
      </Card>
    </div>
  );
}
