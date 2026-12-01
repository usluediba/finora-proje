import { ArrowDownRight, ArrowUpRight } from 'lucide-react';

/**
 * Özet kartı. `change` geçen aya göre yüzde değişimdir; karşılaştırılacak veri yoksa null gelir
 * ve hiçbir değişim rozeti gösterilmez.
 */
export default function StatCard({ title, value, icon: Icon, accent, change, positiveIsGood = true, footer }) {
  const hasChange = change != null && Number.isFinite(change);
  const up = change > 0;
  const good = positiveIsGood ? up : !up;
  return (
    <div className="card relative overflow-hidden p-5">
      <div className={`pointer-events-none absolute -top-10 -right-10 size-32 rounded-full opacity-20 blur-2xl ${accent.glow}`} />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted">{title}</p>
          <p className="mt-2 truncate text-2xl font-bold tracking-tight tabular-nums text-fg" title={value}>
            {value}
          </p>
        </div>
        <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${accent.icon}`}>
          <Icon className="size-5" />
        </span>
      </div>
      <div className="mt-4 flex min-h-5 items-center gap-2 text-xs">
        {hasChange && change === 0 && (
          <span className="rounded-md bg-surface-2 px-1.5 py-0.5 font-semibold text-muted">%0</span>
        )}
        {hasChange && change !== 0 && (
          <span
            className={`inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 font-semibold ${
              good ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
            }`}
          >
            {up ? <ArrowUpRight className="size-3.5" /> : <ArrowDownRight className="size-3.5" />}%
            {Math.abs(change).toLocaleString('tr-TR', { maximumFractionDigits: 1 })}
          </span>
        )}
        <span className="truncate text-muted">{footer}</span>
      </div>
    </div>
  );
}
