import { useFinance } from './useFinance';

/** Recharts SVG öznitelikleri CSS değişkeni kabul etmediği için tema renkleri burada çözülür */
export function useChartTheme() {
  const { preferences } = useFinance();
  const dark = preferences.theme !== 'light';
  return dark
    ? { grid: '#243058', axis: '#94a0c6', surface: '#121a36', cursor: 'rgba(139,92,246,0.08)' }
    : { grid: '#e2e5f1', axis: '#5d6789', surface: '#ffffff', cursor: 'rgba(124,58,237,0.06)' };
}
