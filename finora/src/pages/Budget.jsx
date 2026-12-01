import { useState } from 'react';
import { CalendarClock, Copy, Pencil, PiggyBank, Plus, Target, Trash2, Wallet } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import Button from '../components/ui/Button';
import { Card, CardBody, CardHeader } from '../components/ui/Card';
import EmptyState from '../components/ui/EmptyState';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import MonthPicker from '../components/ui/MonthPicker';
import ProgressBar from '../components/ui/ProgressBar';
import BudgetForm from '../components/budget/BudgetForm';
import BudgetAlerts from '../components/budget/BudgetAlerts';
import CategoryBudgetRow from '../components/budget/CategoryBudgetRow';
import { useFinance } from '../hooks/useFinance';
import { useBudgetStatus } from '../hooks/useBudgetStatus';
import { useToast } from '../hooks/useToast';
import { addMonths, currentMonthKey, daysInMonth, todayKey } from '../utils/date';
import { formatMonth, formatPercent } from '../utils/format';

function Metric({ label, value, sub, tone = 'text-fg', icon: Icon }) {
  return (
    <div className="card p-5">
      <div className="flex items-center gap-2 text-xs font-medium text-muted">
        <Icon className="size-4" /> {label}
      </div>
      <p className={`mt-2 text-xl font-bold tabular-nums ${tone}`}>{value}</p>
      {sub && <p className="mt-1 text-xs text-muted">{sub}</p>}
    </div>
  );
}

export default function Budget() {
  const { budgets, setBudget, fmt } = useFinance();
  const toast = useToast();
  const [month, setMonth] = useState(currentMonthKey());
  const [editing, setEditing] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const { budget, status, alerts } = useBudgetStatus(month);
  const prevBudget = budgets[addMonths(month, -1)];
  const monthLabel = formatMonth(month, 'long');

  const save = (b) => {
    setBudget(month, b);
    setEditing(false);
    toast.success(`${monthLabel} bütçesi kaydedildi.`);
  };

  const copyPrev = () => {
    setBudget(month, structuredClone(prevBudget));
    toast.success('Geçen ayın bütçesi kopyalandı.');
  };

  // Günlük harcama önerisi: yalnızca içinde bulunulan ay için anlamlı
  const isCurrent = month === currentMonthKey();
  const daysLeft = isCurrent ? daysInMonth(month) - Number(todayKey().slice(8)) + 1 : null;
  const dailyAllowance = isCurrent && status.remaining > 0 ? status.remaining / daysLeft : null;

  const budgeted = status.categories.filter((c) => c.limit > 0);
  const unbudgetedWithSpend = status.categories.filter((c) => !c.limit && c.spent > 0);

  return (
    <>
      <PageHeader
        title="Bütçe Yönetimi"
        description="Aylık bütçenizi ve kategori limitlerinizi belirleyin, harcamalarınızı takip edin."
        actions={<MonthPicker value={month} onChange={setMonth} />}
      />

      {!budget ? (
        <Card>
          <EmptyState
            icon={PiggyBank}
            title={`${monthLabel} için bütçe yok`}
            description="Toplam aylık bütçe ve isteğe bağlı kategori limitleri belirleyin. Sınıra yaklaştığınızda ve aştığınızda uyarı alırsınız."
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <Button icon={Plus} onClick={() => setEditing(true)}>
                  Bütçe oluştur
                </Button>
                {prevBudget && (
                  <Button icon={Copy} variant="secondary" onClick={copyPrev}>
                    Geçen aydan kopyala
                  </Button>
                )}
              </div>
            }
          />
          {status.spent > 0 && (
            <p className="-mt-6 pb-8 text-center text-xs text-muted">Bu ay şu ana kadar {fmt(status.spent)} harcandı.</p>
          )}
        </Card>
      ) : (
        <div className="space-y-6">
          <BudgetAlerts alerts={alerts} max={10} />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Metric icon={Target} label="Toplam bütçe" value={fmt(status.total)} sub={`Dağıtılan: ${fmt(status.allocated)}`} />
            <Metric icon={Wallet} label="Harcanan" value={fmt(status.spent)} sub={`${formatPercent(status.percent, 0)} kullanıldı`} />
            <Metric
              icon={PiggyBank}
              label={status.remaining < 0 ? 'Aşım' : 'Kalan bütçe'}
              value={fmt(Math.abs(status.remaining))}
              tone={status.remaining < 0 ? 'text-rose-400' : 'text-teal-400'}
              sub={status.remaining < 0 ? 'Bütçe aşıldı' : 'Harcanabilir tutar'}
            />
            <Metric
              icon={CalendarClock}
              label="Günlük harcama limiti"
              value={dailyAllowance != null ? fmt(dailyAllowance) : '—'}
              sub={isCurrent ? `Ayın kalan ${daysLeft} günü için` : 'Yalnızca içinde bulunulan ay için'}
            />
          </div>

          <Card>
            <CardHeader
              icon={Target}
              title="Genel bütçe kullanımı"
              subtitle={monthLabel}
              action={
                <div className="flex gap-2">
                  <Button size="sm" variant="secondary" icon={Pencil} onClick={() => setEditing(true)}>
                    Düzenle
                  </Button>
                  <Button size="sm" variant="danger-ghost" icon={Trash2} onClick={() => setConfirmRemove(true)}>
                    Kaldır
                  </Button>
                </div>
              }
            />
            <CardBody>
              <div className="flex items-end justify-between text-sm">
                <span className="text-muted">
                  <span className="text-lg font-bold text-fg tabular-nums">{fmt(status.spent)}</span> / {fmt(status.total)}
                </span>
                <span className="font-semibold text-fg">{formatPercent(status.percent, 0)}</span>
              </div>
              <ProgressBar className="mt-3 h-3" percent={status.percent} status={status.status} label="Genel bütçe kullanımı" />
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Kategori bütçeleri" subtitle="Limit belirlenen kategoriler" />
            <CardBody className="pt-1">
              {budgeted.length ? (
                <ul className="divide-y divide-line/60">
                  {budgeted.map((c) => (
                    <CategoryBudgetRow key={c.id} item={c} />
                  ))}
                </ul>
              ) : (
                <EmptyState
                  compact
                  title="Kategori limiti yok"
                  description="Harcamaları daha yakından izlemek için kategorilere limit atayın."
                  action={
                    <Button size="sm" onClick={() => setEditing(true)}>
                      Kategori limiti ekle
                    </Button>
                  }
                />
              )}
              {unbudgetedWithSpend.length > 0 && (
                <>
                  <p className="mt-4 text-xs font-semibold text-muted">Limitsiz harcamalar</p>
                  <ul className="divide-y divide-line/60">
                    {unbudgetedWithSpend.map((c) => (
                      <CategoryBudgetRow key={c.id} item={c} />
                    ))}
                  </ul>
                </>
              )}
            </CardBody>
          </Card>
        </div>
      )}

      <Modal
        open={editing}
        onClose={() => setEditing(false)}
        title={budget ? 'Bütçeyi düzenle' : 'Bütçe oluştur'}
        description={monthLabel}
      >
        {editing && <BudgetForm budget={budget} onSubmit={save} onCancel={() => setEditing(false)} />}
      </Modal>
      <ConfirmDialog
        open={confirmRemove}
        title="Bütçeyi kaldır"
        confirmLabel="Kaldır"
        message={`${monthLabel} bütçesi ve tüm kategori limitleri silinecek. İşlemleriniz etkilenmez.`}
        onCancel={() => setConfirmRemove(false)}
        onConfirm={() => {
          setBudget(month, null);
          setConfirmRemove(false);
          toast.info('Bütçe kaldırıldı.');
        }}
      />
    </>
  );
}
