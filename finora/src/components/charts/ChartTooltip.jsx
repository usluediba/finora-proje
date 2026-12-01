import { useFinance } from '../../hooks/useFinance';
import { formatPercent } from '../../utils/format';

/** Ortak grafik ipucu. `valueType: 'percent'` olan seriler yüzde olarak yazılır. */
export default function ChartTooltip({ active, payload, label, labelFormatter, percentKeys = [] }) {
  const { fmt } = useFinance();
  if (!active || !payload?.length) return null;
  const title = labelFormatter ? labelFormatter(label, payload) : label;
  return (
    <div className="min-w-40 rounded-xl border border-line bg-surface px-3 py-2.5 text-xs shadow-xl">
      {title && <p className="mb-1.5 font-semibold capitalize text-fg">{title}</p>}
      <ul className="space-y-1">
        {payload.map((p) => (
          <li key={p.dataKey ?? p.name} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-2 text-muted">
              <span className="size-2.5 rounded-sm" style={{ background: p.color ?? p.payload?.color }} />
              {p.name}
            </span>
            <span className="font-semibold tabular-nums text-fg">
              {percentKeys.includes(p.dataKey) ? (p.value == null ? '—' : formatPercent(p.value)) : fmt(p.value)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
