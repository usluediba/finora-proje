import { ChevronLeft, ChevronRight } from 'lucide-react';
import { addMonths, currentMonthKey } from '../../utils/date';
import { formatMonth } from '../../utils/format';

export default function MonthPicker({ value, onChange, max = addMonths(currentMonthKey(), 12) }) {
  const label = formatMonth(value, 'long');
  return (
    <div className="inline-flex items-center gap-1 rounded-xl border border-line bg-surface-2 p-1">
      <button
        type="button"
        onClick={() => onChange(addMonths(value, -1))}
        className="rounded-lg p-1.5 text-muted transition hover:bg-surface hover:text-fg"
        aria-label="Önceki ay"
      >
        <ChevronLeft className="size-4" />
      </button>
      <span className="min-w-32 text-center text-sm font-medium capitalize text-fg" aria-live="polite">
        {label}
      </span>
      <button
        type="button"
        onClick={() => onChange(addMonths(value, 1))}
        disabled={value >= max}
        className="rounded-lg p-1.5 text-muted transition hover:bg-surface hover:text-fg disabled:opacity-30"
        aria-label="Sonraki ay"
      >
        <ChevronRight className="size-4" />
      </button>
    </div>
  );
}
