import { useContext } from 'react';
import { FinanceContext } from '../context/contexts';

export function useFinance() {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error('useFinance, FinanceProvider içinde kullanılmalı.');
  return ctx;
}
