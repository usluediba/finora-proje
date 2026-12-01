import { RotateCcw, Search } from 'lucide-react';
import Segmented from '../ui/Segmented';
import Button from '../ui/Button';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../../utils/constants';
import { DATE_PRESETS } from '../../hooks/useTransactionFilters';

export default function TransactionFilters({ filters, update, reset, isFiltered }) {
  const categoryOptions =
    filters.type === 'income' ? INCOME_CATEGORIES : filters.type === 'expense' ? EXPENSE_CATEGORIES : null;

  const changeType = (type) => {
    const list = type === 'income' ? INCOME_CATEGORIES : type === 'expense' ? EXPENSE_CATEGORIES : null;
    const keep = filters.category === 'all' || !list || list.some((c) => c.id === filters.category);
    update({ type, category: keep ? filters.category : 'all' });
  };

  return (
    <div className="space-y-3 p-4 sm:p-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={filters.search}
            onChange={(e) => update({ search: e.target.value })}
            placeholder="Açıklama, kategori veya tutar ara…"
            className="input pl-9"
            aria-label="İşlem ara"
          />
        </div>
        <Segmented
          label="İşlem türü filtresi"
          value={filters.type}
          onChange={changeType}
          options={[
            { value: 'all', label: 'Tümü' },
            { value: 'income', label: 'Gelirler', activeClass: 'bg-emerald-600 text-white shadow' },
            { value: 'expense', label: 'Giderler', activeClass: 'bg-rose-600 text-white shadow' },
          ]}
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <select
          className="input"
          value={filters.category}
          onChange={(e) => update({ category: e.target.value })}
          aria-label="Kategori filtresi"
        >
          <option value="all">Tüm kategoriler</option>
          {categoryOptions ? (
            categoryOptions.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))
          ) : (
            <>
              <optgroup label="Gider">
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Gelir">
                {INCOME_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </optgroup>
            </>
          )}
        </select>

        <select
          className="input"
          value={filters.preset}
          onChange={(e) => update({ preset: e.target.value })}
          aria-label="Tarih aralığı"
        >
          {DATE_PRESETS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
            </option>
          ))}
        </select>

        <select className="input" value={filters.sort} onChange={(e) => update({ sort: e.target.value })} aria-label="Sıralama">
          <option value="date-desc">En yeni önce</option>
          <option value="date-asc">En eski önce</option>
          <option value="amount-desc">Tutar (yüksek → düşük)</option>
          <option value="amount-asc">Tutar (düşük → yüksek)</option>
        </select>

        <Button variant="secondary" icon={RotateCcw} onClick={reset} disabled={!isFiltered} className="h-auto py-2.5">
          Filtreleri temizle
        </Button>
      </div>

      {filters.preset === 'custom' && (
        <div className="grid grid-cols-2 gap-3 sm:max-w-md">
          <label className="block">
            <span className="label">Başlangıç</span>
            <input
              type="date"
              className="input"
              value={filters.from}
              max={filters.to || undefined}
              onChange={(e) => update({ from: e.target.value })}
            />
          </label>
          <label className="block">
            <span className="label">Bitiş</span>
            <input
              type="date"
              className="input"
              value={filters.to}
              min={filters.from || undefined}
              onChange={(e) => update({ to: e.target.value })}
            />
          </label>
        </div>
      )}
    </div>
  );
}
