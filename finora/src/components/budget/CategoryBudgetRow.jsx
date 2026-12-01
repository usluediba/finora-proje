import { AlertTriangle, OctagonAlert } from 'lucide-react';
import CategoryIcon from '../ui/CategoryIcon';
import ProgressBar from '../ui/ProgressBar';
import { useFinance } from '../../hooks/useFinance';
import { formatPercent } from '../../utils/format';

export default function CategoryBudgetRow({ item }) {
  const { fmt } = useFinance();
  const { limit, spent, remaining, percent, status } = item;
  return (
    <li className="py-4">
      <div className="flex items-center gap-3">
        <CategoryIcon categoryId={item.id} size="sm" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 text-sm font-medium text-fg">
              {item.label}
              {status === 'exceeded' && <OctagonAlert className="size-4 text-rose-400" aria-label="Bütçe aşıldı" />}
              {status === 'warning' && <AlertTriangle className="size-4 text-amber-400" aria-label="Sınıra yaklaşıldı" />}
            </p>
            <p className="text-sm tabular-nums text-fg">
              {fmt(spent)}
              <span className="text-muted"> / {limit ? fmt(limit) : 'limit yok'}</span>
            </p>
          </div>
          {limit ? (
            <>
              <ProgressBar className="mt-2" percent={percent} status={status} label={`${item.label} bütçe kullanımı`} />
              <div className="mt-1.5 flex justify-between text-[11px]">
                <span className="text-muted">{formatPercent(percent, 0)} kullanıldı</span>
                <span className={remaining < 0 ? 'font-semibold text-rose-400' : 'text-muted'}>
                  {remaining < 0 ? `${fmt(-remaining)} aşıldı` : `${fmt(remaining)} kaldı`}
                </span>
              </div>
            </>
          ) : (
            <p className="mt-1 text-[11px] text-muted">Bu kategori için limit belirlenmedi.</p>
          )}
        </div>
      </div>
    </li>
  );
}
