import { useState } from 'react';
import Button from '../ui/Button';
import CategoryIcon from '../ui/CategoryIcon';
import { EXPENSE_CATEGORIES } from '../../utils/constants';
import { validateBudgetAmount } from '../../utils/validation';
import { useFinance } from '../../hooks/useFinance';

const toInput = (n) => (n ? String(n).replace('.', ',') : '');

export default function BudgetForm({ budget, onSubmit, onCancel }) {
  const { fmt } = useFinance();
  const [total, setTotal] = useState(toInput(budget?.total));
  const [cats, setCats] = useState(() =>
    Object.fromEntries(EXPENSE_CATEGORIES.map((c) => [c.id, toInput(budget?.categories?.[c.id])])),
  );
  const [errors, setErrors] = useState({});

  const clean = (v) => v.replace(/[^\d.,]/g, '');

  const catSum = EXPENSE_CATEGORIES.reduce((s, c) => {
    const r = validateBudgetAmount(cats[c.id]);
    return s + (r.valid ? r.value : 0);
  }, 0);
  const totalParsed = validateBudgetAmount(total, { required: true });

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    const t = validateBudgetAmount(total, { required: true });
    if (!t.valid) errs.total = t.error;
    else if (t.value <= 0) errs.total = "Toplam bütçe 0'dan büyük olmalıdır.";

    const categories = {};
    for (const c of EXPENSE_CATEGORIES) {
      const r = validateBudgetAmount(cats[c.id]);
      if (!r.valid) errs[c.id] = r.error;
      else if (r.value > 0) categories[c.id] = r.value;
    }
    if (!errs.total && t.valid && catSum > t.value) {
      errs.total = `Kategori bütçelerinin toplamı (${fmt(catSum)}) toplam bütçeyi aşıyor.`;
    }
    setErrors(errs);
    if (Object.keys(errs).length) return;
    onSubmit({ total: t.value, categories });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div>
        <label htmlFor="budget-total" className="label">
          Aylık toplam bütçe
        </label>
        <input
          id="budget-total"
          name="total"
          inputMode="decimal"
          data-autofocus
          className={`input text-base font-semibold ${errors.total ? 'input-error' : ''}`}
          placeholder="Örn. 30000"
          value={total}
          onChange={(e) => setTotal(clean(e.target.value))}
          aria-invalid={Boolean(errors.total)}
          aria-describedby="budget-total-msg"
        />
        <p id="budget-total-msg" className={`mt-1.5 text-xs ${errors.total ? 'text-rose-400' : 'text-muted'}`}>
          {errors.total ??
            `Kategorilere dağıtılan: ${fmt(catSum)}${
              totalParsed.valid && totalParsed.value ? ` · Dağıtılmamış: ${fmt(totalParsed.value - catSum)}` : ''
            }`}
        </p>
      </div>

      <div>
        <p className="label">Kategori bütçeleri (isteğe bağlı)</p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {EXPENSE_CATEGORIES.map((c) => (
            <div key={c.id}>
              <label htmlFor={`budget-${c.id}`} className="flex items-center gap-2.5 rounded-xl border border-line bg-surface-2 py-1.5 pr-1.5 pl-2 focus-within:border-brand-500">
                <CategoryIcon categoryId={c.id} size="sm" />
                <span className="flex-1 text-sm text-fg">{c.label}</span>
                <input
                  id={`budget-${c.id}`}
                  inputMode="decimal"
                  className="w-28 rounded-lg bg-transparent px-2 py-1.5 text-right text-sm text-fg outline-none placeholder:text-muted/60"
                  placeholder="—"
                  value={cats[c.id]}
                  onChange={(e) => setCats((s) => ({ ...s, [c.id]: clean(e.target.value) }))}
                  aria-invalid={Boolean(errors[c.id])}
                />
              </label>
              {errors[c.id] && <p className="mt-1 text-xs text-rose-400">{errors[c.id]}</p>}
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onCancel}>
          Vazgeç
        </Button>
        <Button type="submit">Bütçeyi kaydet</Button>
      </div>
    </form>
  );
}
