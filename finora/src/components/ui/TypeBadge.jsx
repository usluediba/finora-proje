import { TYPE_LABELS } from '../../utils/constants';

export default function TypeBadge({ type }) {
  const cls = type === 'income' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400';
  return <span className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${cls}`}>{TYPE_LABELS[type]}</span>;
}

export function DemoBadge() {
  return (
    <span className="inline-flex rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-400" title="Örnek veri">
      Örnek
    </span>
  );
}
