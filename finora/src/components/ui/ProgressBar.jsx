const COLORS = {
  ok: 'bg-gradient-to-r from-brand-600 to-brand-400',
  warning: 'bg-gradient-to-r from-amber-500 to-amber-300',
  exceeded: 'bg-gradient-to-r from-rose-600 to-rose-400',
  none: 'bg-muted/40',
};

export default function ProgressBar({ percent, status = 'ok', label, className = '' }) {
  const width = Math.max(0, Math.min(100, percent ?? 0));
  return (
    <div
      className={`h-2 w-full overflow-hidden rounded-full bg-surface-2 ${className}`}
      role="progressbar"
      aria-valuenow={Math.round(percent ?? 0)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <div className={`h-full rounded-full transition-[width] duration-500 ${COLORS[status]}`} style={{ width: `${width}%` }} />
    </div>
  );
}
