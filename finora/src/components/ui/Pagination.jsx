import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ page, pageCount, onChange, total, pageSize }) {
  if (pageCount <= 1) return null;
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  return (
    <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-3 text-xs text-muted">
      <span>
        {from}–{to} / {total} işlem
      </span>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onChange(page - 1)}
          disabled={page === 1}
          className="rounded-lg p-1.5 hover:bg-surface-2 hover:text-fg disabled:opacity-30"
          aria-label="Önceki sayfa"
        >
          <ChevronLeft className="size-4" />
        </button>
        <span className="px-2 font-medium text-fg">
          {page} / {pageCount}
        </span>
        <button
          type="button"
          onClick={() => onChange(page + 1)}
          disabled={page === pageCount}
          className="rounded-lg p-1.5 hover:bg-surface-2 hover:text-fg disabled:opacity-30"
          aria-label="Sonraki sayfa"
        >
          <ChevronRight className="size-4" />
        </button>
      </div>
    </div>
  );
}
