import { useCallback, useEffect, useMemo, useReducer } from 'react';
import { FinanceContext } from './contexts';
import { financeReducer } from './financeReducer';
import {
  clearAll,
  createId,
  generateSampleBudget,
  generateSampleTransactions,
  loadState,
  saveBudgets,
  saveMeta,
  savePreferences,
  saveTransactions,
} from '../services/financeService';
import { DEFAULT_PREFERENCES, STORAGE_KEYS } from '../utils/constants';
import { currentMonthKey } from '../utils/date';
import { formatCurrency } from '../utils/format';
import { useToast } from '../hooks/useToast';

export default function FinanceProvider({ children }) {
  const [state, dispatch] = useReducer(financeReducer, undefined, loadState);
  const toast = useToast();

  // Her alan değiştiğinde ilgili anahtarı kalıcı hale getir (toast API'si sabit referanstır)
  useEffect(() => {
    const r = saveTransactions(state.transactions);
    if (!r.ok) toast.error(r.error);
  }, [state.transactions, toast]);
  useEffect(() => {
    const r = saveBudgets(state.budgets);
    if (!r.ok) toast.error(r.error);
  }, [state.budgets, toast]);
  useEffect(() => {
    const r = savePreferences(state.preferences);
    if (!r.ok) toast.error(r.error);
  }, [state.preferences, toast]);
  useEffect(() => {
    saveMeta(state.meta);
  }, [state.meta]);

  // Tema
  useEffect(() => {
    document.documentElement.dataset.theme = state.preferences.theme;
  }, [state.preferences.theme]);

  // Diğer sekmelerde yapılan değişiklikleri senkronize et
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key && Object.values(STORAGE_KEYS).includes(e.key)) dispatch({ type: 'HYDRATE', payload: loadState() });
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const addTransaction = useCallback((values) => {
    const now = new Date().toISOString();
    const tx = { id: createId(), ...values, createdAt: now, updatedAt: now };
    dispatch({ type: 'ADD_TX', payload: tx });
    return tx;
  }, []);

  const updateTransaction = useCallback((id, values, original) => {
    const tx = { ...original, ...values, id, updatedAt: new Date().toISOString() };
    delete tx.demo; // kullanıcı tarafından düzenlenen kayıt artık kullanıcı verisidir
    dispatch({ type: 'UPDATE_TX', payload: tx });
    return tx;
  }, []);

  const deleteTransaction = useCallback((id) => dispatch({ type: 'DELETE_TX', id }), []);
  const restoreTransaction = useCallback((tx) => dispatch({ type: 'RESTORE_TX', payload: tx }), []);

  const setBudget = useCallback((month, budget) => dispatch({ type: 'SET_BUDGET', month, budget }), []);

  const updatePreferences = useCallback((payload) => dispatch({ type: 'SET_PREFERENCES', payload }), []);

  const loadSampleData = useCallback(() => {
    dispatch({
      type: 'LOAD_SAMPLE',
      transactions: generateSampleTransactions(Date.now() % 100000),
      month: currentMonthKey(),
      budget: generateSampleBudget(),
    });
  }, []);

  const removeSampleData = useCallback(() => dispatch({ type: 'REMOVE_SAMPLE' }), []);

  const importData = useCallback((data) => dispatch({ type: 'IMPORT', payload: data }), []);

  const resetAll = useCallback(() => {
    clearAll();
    dispatch({
      type: 'RESET',
      payload: { transactions: [], budgets: {}, preferences: { ...DEFAULT_PREFERENCES }, meta: { version: 1, demoBudgetMonths: [] } },
    });
  }, []);

  const currency = state.preferences.currency;
  const fmt = useCallback((v, opts) => formatCurrency(v, currency, opts), [currency]);

  const hasDemoData = useMemo(
    () => state.transactions.some((t) => t.demo) || (state.meta.demoBudgetMonths ?? []).length > 0,
    [state.transactions, state.meta],
  );

  const value = useMemo(
    () => ({
      ...state,
      fmt,
      hasDemoData,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      restoreTransaction,
      setBudget,
      updatePreferences,
      loadSampleData,
      removeSampleData,
      importData,
      resetAll,
    }),
    [state, fmt, hasDemoData, addTransaction, updateTransaction, deleteTransaction, restoreTransaction, setBudget, updatePreferences, loadSampleData, removeSampleData, importData, resetAll],
  );

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}
