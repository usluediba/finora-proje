import { useMemo } from 'react';
import { useFinance } from './useFinance';
import { budgetAlerts, budgetStatus } from '../utils/stats';
import { currentMonthKey } from '../utils/date';

/** Belirtilen ayın bütçe durumu ve uyarıları */
export function useBudgetStatus(monthKey = currentMonthKey()) {
  const { budgets, transactions, preferences, fmt } = useFinance();
  const budget = budgets[monthKey];
  return useMemo(() => {
    const status = budgetStatus(budget, transactions, monthKey, preferences.budgetWarningThreshold);
    return { budget, status, alerts: budgetAlerts(status, fmt) };
  }, [budget, transactions, monthKey, preferences.budgetWarningThreshold, fmt]);
}
