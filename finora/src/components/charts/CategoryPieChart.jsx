import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import ChartTooltip from './ChartTooltip';
import { useChartTheme } from '../../hooks/useChartTheme';
import { useFinance } from '../../hooks/useFinance';
import { formatPercent } from '../../utils/format';

/**
 * Kategori bazlı dağılım (halka grafik) + değerli lejant listesi.
 * Lejant listesi aynı zamanda grafiğin tablo görünümüdür.
 */
export default function CategoryPieChart({ data, height = 220, centerLabel = 'Toplam gider', layout = 'stack' }) {
  const theme = useChartTheme();
  const { fmt } = useFinance();
  const total = data.reduce((s, d) => s + d.value, 0);

  return (
    <div className={layout === 'side' ? 'grid items-center gap-6 sm:grid-cols-2' : ''}>
      <div className="relative" style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="label"
              innerRadius="64%"
              outerRadius="94%"
              paddingAngle={data.length > 1 ? 2 : 0}
              stroke={theme.surface}
              strokeWidth={2}
              cornerRadius={4}
              animationDuration={600}
            >
              {data.map((d) => (
                <Cell key={d.id} fill={d.color} />
              ))}
            </Pie>
            <Tooltip content={<ChartTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
          <div>
            <p className="text-[11px] text-muted">{centerLabel}</p>
            <p className="text-base font-bold tabular-nums text-fg">{fmt(total, { compact: total >= 1_000_000 })}</p>
          </div>
        </div>
      </div>
      <ul className={`space-y-2.5 ${layout === 'side' ? '' : 'mt-5'}`}>
        {data.map((d) => (
          <li key={d.id} className="flex items-center gap-3 text-sm">
            <span className="size-2.5 shrink-0 rounded-sm" style={{ background: d.color }} />
            <span className="flex-1 truncate text-fg">{d.label}</span>
            <span className="text-xs text-muted tabular-nums">{formatPercent(d.percent)}</span>
            <span className="w-24 text-right font-medium tabular-nums text-fg">{fmt(d.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
