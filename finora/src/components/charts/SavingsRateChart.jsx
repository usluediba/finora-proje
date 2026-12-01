import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import ChartTooltip from './ChartTooltip';
import { useChartTheme } from '../../hooks/useChartTheme';
import { SERIES_COLORS } from '../../utils/constants';

/** Aylık tasarruf oranı (%). Geliri olmayan aylarda oran tanımsızdır ve çizgide boşluk bırakılır. */
export default function SavingsRateChart({ data, height = 240 }) {
  const theme = useChartTheme();
  return (
    <div style={{ height }} className="-ml-2">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke={theme.grid} strokeDasharray="3 3" />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: theme.axis, fontSize: 12 }} />
          <YAxis
            tickLine={false}
            axisLine={false}
            width={48}
            tick={{ fill: theme.axis, fontSize: 11 }}
            tickFormatter={(v) => `%${v}`}
          />
          <ReferenceLine y={0} stroke={theme.axis} strokeOpacity={0.6} />
          <Tooltip
            cursor={{ stroke: theme.axis, strokeDasharray: '3 3' }}
            content={<ChartTooltip percentKeys={['savingsRate']} labelFormatter={(_, p) => p?.[0]?.payload?.fullLabel} />}
          />
          <Line
            type="monotone"
            dataKey="savingsRate"
            name="Tasarruf oranı"
            stroke={SERIES_COLORS.net}
            strokeWidth={2}
            connectNulls={false}
            dot={{ r: 4, fill: SERIES_COLORS.net, stroke: theme.surface, strokeWidth: 2 }}
            activeDot={{ r: 6, stroke: theme.surface, strokeWidth: 2 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
