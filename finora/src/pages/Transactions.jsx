import { useMemo, useState } from 'react';
import { ArrowDownCircle, ArrowUpCircle, Download, SearchX, Receipt } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import Button from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import EmptyState from '../components/ui/EmptyState';
import Pagination from '../components/ui/Pagination';
import TransactionFilters from '../components/transactions/TransactionFilters';
import TransactionTable from '../components/transactions/TransactionTable';
import { useFinance } from '../hooks/useFinance';
import { useUI } from '../hooks/useUI';
import { useToast } from '../hooks/useToast';
import { useTransactionFilters } from '../hooks/useTransactionFilters';
import { totals } from '../utils/stats';
import { downloadFile, transactionsToCsv } from '../utils/csv';
import { todayKey } from '../utils/date';

const PAGE_SIZE = 15;

function Summary({ label, value, cls = 'text-fg' }) {
  return (
    <div className="rounded-xl border border-line bg-surface-2/60 px-4 py-3">
      <p className="text-[11px] font-medium text-muted">{label}</p>
      <p className={`mt-0.5 text-sm font-semibold tabular-nums ${cls}`}>{value}</p>
    </div>
  );
}

export default function Transactions() {
  const { transactions, fmt } = useFinance();
  const { openCreate } = useUI();
  const toast = useToast();
  const { filters, update: updateFilters, reset: resetFilters, filtered, isFiltered } = useTransactionFilters(transactions);
  const [requestedPage, setPage] = useState(1);

  // Filtre değişince ilk sayfaya dön; silme sonrası sayfa sayısı azalırsa son sayfaya sabitle
  const update = (patch) => {
    updateFilters(patch);
    setPage(1);
  };
  const reset = () => {
    resetFilters();
    setPage(1);
  };
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const page = Math.min(requestedPage, pageCount);

  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const sum = useMemo(() => totals(filtered), [filtered]);

  const exportCsv = () => {
    downloadFile(transactionsToCsv(filtered), `finora-islemler-${todayKey()}.csv`, 'text/csv');
    toast.success(`${filtered.length} işlem CSV olarak indirildi.`);
  };

  return (
    <>
      <PageHeader
        title="İşlem Geçmişi"
        description="Tüm gelir ve giderlerinizi arayın, filtreleyin, düzenleyin."
        actions={
          <>
            <Button icon={ArrowUpCircle} variant="secondary" onClick={() => openCreate('income')}>
              Gelir ekle
            </Button>
            <Button icon={ArrowDownCircle} onClick={() => openCreate('expense')}>
              Gider ekle
            </Button>
          </>
        }
      />

      {transactions.length === 0 ? (
        <Card>
          <EmptyState
            icon={Receipt}
            title="Henüz işlem yok"
            description="İlk gelir veya giderinizi ekleyerek başlayın."
            action={<Button onClick={() => openCreate('expense')}>İlk işlemi ekle</Button>}
          />
        </Card>
      ) : (
        <Card>
          <TransactionFilters filters={filters} update={update} reset={reset} isFiltered={isFiltered} />
          <div className="grid grid-cols-2 gap-3 border-t border-line px-4 py-4 sm:px-5 lg:grid-cols-4">
            <Summary label="İşlem sayısı" value={filtered.length} />
            <Summary label="Gelir" value={fmt(sum.income)} cls="text-teal-400" />
            <Summary label="Gider" value={fmt(sum.expense)} cls="text-rose-400" />
            <Summary label="Net" value={fmt(sum.balance)} cls={sum.balance >= 0 ? 'text-fg' : 'text-rose-400'} />
          </div>
          <div className="flex items-center justify-between border-t border-line px-5 py-3">
            <p className="text-xs text-muted">{isFiltered ? 'Filtrelenmiş sonuçlar' : 'Tüm işlemler'}</p>
            <Button size="sm" variant="ghost" icon={Download} onClick={exportCsv} disabled={!filtered.length}>
              CSV indir
            </Button>
          </div>
          <div className="border-t border-line">
            {filtered.length ? (
              <TransactionTable transactions={pageItems} />
            ) : (
              <EmptyState
                compact
                icon={SearchX}
                title="Sonuç bulunamadı"
                description="Arama veya filtre kriterlerinize uyan işlem yok."
                action={
                  <Button size="sm" variant="secondary" onClick={reset}>
                    Filtreleri temizle
                  </Button>
                }
              />
            )}
          </div>
          <Pagination page={page} pageCount={pageCount} onChange={setPage} total={filtered.length} pageSize={PAGE_SIZE} />
        </Card>
      )}
    </>
  );
}
