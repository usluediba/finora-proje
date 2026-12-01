import { Bar, CartesianGrid, ComposedChart, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import ChartTooltip from './ChartTooltip';
import ChartLegend from './ChartLegend';
import { useChartTheme } from '../../hooks/useChartTheme';
import { useFinance } from '../../hooks/useFinance';
import { SERIES_COLORS } from '../../utils/constants';

/** Gelir-gider karşılaştırması: yan yana çubuklar + net çizgisi (tek eksen, aynı birim) */
export default function ComparisonChart({ data, height = 300 }) {
  const theme = useChartTheme();
  const { fmt } = useFinance();
  return (
    <div>
      <ChartLegend
        items={[
          { label: 'Gelir', color: SERIES_COLORS.income },
          { label: 'Gider', color: SERIES_COLORS.expense },
          { label: 'Net (gelir − gider)', color: SERIES_COLORS.net, line: true },
        ]}
      />
      <div style={{ height }} className="mt-3 -ml-2">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} barGap={2} barCategoryGap="24%">
            <CartesianGrid vertical={false} stroke={theme.grid} strokeDasharray="3 3" />
            <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: theme.axis, fontSize: 12 }} />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={64}
              tick={{ fill: theme.axis, fontSize: 11 }}
              tickFormatter={(v) => fmt(v, { compact: true })}
            />
            <ReferenceLine y={0} stroke={theme.axis} strokeOpacity={0.5} />
            <Tooltip
              cursor={{ fill: theme.cursor }}
              content={<ChartTooltip labelFormatter={(_, p) => p?.[0]?.payload?.fullLabel} />}
            />
            <Bar dataKey="income" name="Gelir" fill={SERIES_COLORS.income} radius={[4, 4, 0, 0]} maxBarSize={28} />
            <Bar dataKey="expense" name="Gider" fill={SERIES_COLORS.expense} radius={[4, 4, 0, 0]} maxBarSize={28} />
            <Line
              type="monotone"
              dataKey="net"
              name="Net"
              stroke={SERIES_COLORS.net}
              strokeWidth={2}
              dot={{ r: 4, fill: SERIES_COLORS.net, stroke: theme.surface, strokeWidth: 2 }}
              activeDot={{ r: 6, stroke: theme.surface, strokeWidth: 2 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
