import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import ChartTooltip from './ChartTooltip';
import ChartLegend from './ChartLegend';
import { useChartTheme } from '../../hooks/useChartTheme';
import { useFinance } from '../../hooks/useFinance';
import { SERIES_COLORS } from '../../utils/constants';

/** Aylık gelir ve gider eğilimi (alan grafiği) */
export default function IncomeExpenseChart({ data, height = 280 }) {
  const theme = useChartTheme();
  const { fmt } = useFinance();
  return (
    <div>
      <ChartLegend
        items={[
          { label: 'Gelir', color: SERIES_COLORS.income },
          { label: 'Gider', color: SERIES_COLORS.expense },
        ]}
      />
      <div style={{ height }} className="mt-3 -ml-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <defs>
              {['income', 'expense'].map((k) => (
                <linearGradient key={k} id={`grad-${k}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={SERIES_COLORS[k]} stopOpacity={0.28} />
                  <stop offset="100%" stopColor={SERIES_COLORS[k]} stopOpacity={0} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid vertical={false} stroke={theme.grid} strokeDasharray="3 3" />
            <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: theme.axis, fontSize: 12 }} />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={64}
              tick={{ fill: theme.axis, fontSize: 11 }}
              tickFormatter={(v) => fmt(v, { compact: true })}
            />
            <Tooltip
              cursor={{ stroke: theme.axis, strokeDasharray: '3 3' }}
              content={<ChartTooltip labelFormatter={(_, p) => p?.[0]?.payload?.fullLabel} />}
            />
            <Area
              type="monotone"
              dataKey="income"
              name="Gelir"
              stroke={SERIES_COLORS.income}
              strokeWidth={2}
              fill="url(#grad-income)"
              activeDot={{ r: 5, strokeWidth: 2, stroke: theme.surface }}
            />
            <Area
              type="monotone"
              dataKey="expense"
              name="Gider"
              stroke={SERIES_COLORS.expense}
              strokeWidth={2}
              fill="url(#grad-expense)"
              activeDot={{ r: 5, strokeWidth: 2, stroke: theme.surface }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
