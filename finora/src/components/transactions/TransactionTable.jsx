import CategoryIcon from '../ui/CategoryIcon';
import TypeBadge, { DemoBadge } from '../ui/TypeBadge';
import TransactionActions from './TransactionActions';
import { getCategory } from '../../utils/constants';
import { formatDate } from '../../utils/format';
import { useFinance } from '../../hooks/useFinance';

function Amount({ tx }) {
  const { fmt } = useFinance();
  const income = tx.type === 'income';
  return (
    <span className={`font-semibold tabular-nums ${income ? 'text-emerald-400' : 'text-rose-400'}`}>
      {income ? '+' : '−'}
      {fmt(tx.amount)}
    </span>
  );
}

/** Masaüstünde tablo, mobilde kart listesi olarak görünür */
export default function TransactionTable({ transactions, showActions = true }) {
  return (
    <>
      {/* md ve üzeri: tablo */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-line text-xs text-muted">
              <th className="px-5 py-3 font-medium">İşlem</th>
              <th className="px-3 py-3 font-medium">Kategori</th>
              <th className="px-3 py-3 font-medium">Tarih</th>
              <th className="px-3 py-3 font-medium">Tür</th>
              <th className="px-3 py-3 text-right font-medium">Tutar</th>
              {showActions && (
                <th className="px-5 py-3 text-right font-medium">
                  <span className="sr-only">İşlemler</span>
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {transactions.map((t) => (
              <tr key={t.id} className="border-b border-line/60 transition last:border-0 hover:bg-surface-2/60">
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <CategoryIcon categoryId={t.category} size="sm" />
                    <span className="max-w-64 truncate font-medium text-fg" title={t.description}>
                      {t.description}
                    </span>
                    {t.demo && <DemoBadge />}
                  </div>
                </td>
                <td className="px-3 py-3 text-muted">{getCategory(t.category).label}</td>
                <td className="px-3 py-3 whitespace-nowrap text-muted">{formatDate(t.date)}</td>
                <td className="px-3 py-3">
                  <TypeBadge type={t.type} />
                </td>
                <td className="px-3 py-3 text-right whitespace-nowrap">
                  <Amount tx={t} />
                </td>
                {showActions && (
                  <td className="px-5 py-3">
                    <TransactionActions transaction={t} />
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* mobil: liste */}
      <ul className="divide-y divide-line/60 md:hidden">
        {transactions.map((t) => (
          <li key={t.id} className="flex items-center gap-3 px-4 py-3">
            <CategoryIcon categoryId={t.category} size="sm" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="truncate text-sm font-medium text-fg">{t.description}</p>
                {t.demo && <DemoBadge />}
              </div>
              <p className="text-xs text-muted">
                {getCategory(t.category).label} · {formatDate(t.date, { day: '2-digit', month: 'short' })}
              </p>
            </div>
            <div className="flex flex-col items-end gap-0.5 text-sm">
              <Amount tx={t} />
              {showActions && <TransactionActions transaction={t} />}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
