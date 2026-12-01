import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import ChartTooltip from './ChartTooltip';
import { useChartTheme } from '../../hooks/useChartTheme';
import { useFinance } from '../../hooks/useFinance';

/** Tek seri aylık çubuk grafik (aylık gelir veya aylık gider) */
export default function MonthlyBarChart({ data, dataKey, name, color, height = 240 }) {
  const theme = useChartTheme();
  const { fmt } = useFinance();
  return (
    <div style={{ height }} className="-ml-2">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} barCategoryGap="28%">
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
            cursor={{ fill: theme.cursor }}
            content={<ChartTooltip labelFormatter={(_, p) => p?.[0]?.payload?.fullLabel} />}
          />
          <Bar dataKey={dataKey} name={name} fill={color} radius={[4, 4, 0, 0]} maxBarSize={40} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
