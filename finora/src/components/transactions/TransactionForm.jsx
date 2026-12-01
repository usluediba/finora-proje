import { useState } from 'react';
import { ArrowDownCircle, ArrowUpCircle } from 'lucide-react';
import Field from '../ui/Field';
import Button from '../ui/Button';
import Segmented from '../ui/Segmented';
import { LIMITS, getCategoriesByType } from '../../utils/constants';
import { todayKey } from '../../utils/date';
import { validateTransaction } from '../../utils/validation';

function toFormValues(tx, defaultType) {
  if (tx) {
    return {
      type: tx.type,
      amount: String(tx.amount).replace('.', ','),
      category: tx.category,
      description: tx.description,
      date: tx.date,
    };
  }
  return { type: defaultType, amount: '', category: '', description: '', date: todayKey() };
}

export default function TransactionForm({ transaction, defaultType = 'expense', onSubmit, onCancel }) {
  const [values, setValues] = useState(() => toFormValues(transaction, defaultType));
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const categories = getCategoriesByType(values.type);
  const isEdit = Boolean(transaction);

  const set = (patch) => {
    const next = { ...values, ...patch };
    setValues(next);
    if (submitted) setErrors(validateTransaction(next).errors);
  };

  const changeType = (type) => {
    // Tür değiştiğinde uyumsuz kategoriyi temizle
    const valid = getCategoriesByType(type).some((c) => c.id === values.category);
    set({ type, category: valid ? values.category : '' });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    const result = validateTransaction(values);
    setErrors(result.errors);
    if (!result.valid) {
      const firstKey = ['amount', 'category', 'description', 'date'].find((k) => result.errors[k]);
      e.currentTarget.querySelector(`[name="${firstKey}"]`)?.focus();
      return;
    }
    onSubmit(result.values);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div>
        <span className="label">İşlem türü</span>
        <Segmented
          label="İşlem türü"
          className="w-full"
          value={values.type}
          onChange={changeType}
          options={[
            {
              value: 'expense',
              label: (
                <span className="inline-flex items-center gap-1.5">
                  <ArrowDownCircle className="size-4" /> Gider
                </span>
              ),
              activeClass: 'bg-rose-600 text-white shadow',
            },
            {
              value: 'income',
              label: (
                <span className="inline-flex items-center gap-1.5">
                  <ArrowUpCircle className="size-4" /> Gelir
                </span>
              ),
              activeClass: 'bg-emerald-600 text-white shadow',
            },
          ]}
        />
      </div>

      <Field label="Tutar" error={errors.amount} hint="Örn. 1250,50">
        {({ id, describedBy, invalid }) => (
          <input
            id={id}
            name="amount"
            inputMode="decimal"
            autoComplete="off"
            data-autofocus
            className={`input text-base font-semibold ${invalid ? 'input-error' : ''}`}
            placeholder="0,00"
            value={values.amount}
            onChange={(e) => set({ amount: e.target.value.replace(/[^\d.,]/g, '') })}
            aria-invalid={invalid}
            aria-describedby={describedBy}
          />
        )}
      </Field>

      <Field label="Kategori" error={errors.category}>
        {({ id, describedBy, invalid }) => (
          <select
            id={id}
            name="category"
            className={`input ${invalid ? 'input-error' : ''}`}
            value={values.category}
            onChange={(e) => set({ category: e.target.value })}
            aria-invalid={invalid}
            aria-describedby={describedBy}
          >
            <option value="">Kategori seçin</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        )}
      </Field>

      <Field
        label="Açıklama"
        error={errors.description}
        hint={`${values.description.length}/${LIMITS.MAX_DESCRIPTION}`}
      >
        {({ id, describedBy, invalid }) => (
          <input
            id={id}
            name="description"
            maxLength={LIMITS.MAX_DESCRIPTION}
            className={`input ${invalid ? 'input-error' : ''}`}
            placeholder={values.type === 'income' ? 'Örn. Kasım maaşı' : 'Örn. Haftalık market alışverişi'}
            value={values.description}
            onChange={(e) => set({ description: e.target.value })}
            aria-invalid={invalid}
            aria-describedby={describedBy}
          />
        )}
      </Field>

      <Field label="Tarih" error={errors.date}>
        {({ id, describedBy, invalid }) => (
          <input
            id={id}
            name="date"
            type="date"
            min={LIMITS.MIN_DATE}
            className={`input ${invalid ? 'input-error' : ''}`}
            value={values.date}
            onChange={(e) => set({ date: e.target.value })}
            aria-invalid={invalid}
            aria-describedby={describedBy}
          />
        )}
      </Field>

      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onCancel}>
          Vazgeç
        </Button>
        <Button type="submit">{isEdit ? 'Değişiklikleri kaydet' : values.type === 'income' ? 'Geliri ekle' : 'Gideri ekle'}</Button>
      </div>
    </form>
  );
}
