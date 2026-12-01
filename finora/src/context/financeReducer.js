export const initialMeta = { version: 1, demoBudgetMonths: [] };

export function financeReducer(state, action) {
  switch (action.type) {
    case 'HYDRATE':
      return { ...action.payload };
    case 'ADD_TX':
      return { ...state, transactions: [action.payload, ...state.transactions] };
    case 'UPDATE_TX':
      return {
        ...state,
        transactions: state.transactions.map((t) => (t.id === action.payload.id ? action.payload : t)),
      };
    case 'DELETE_TX':
      return { ...state, transactions: state.transactions.filter((t) => t.id !== action.id) };
    case 'RESTORE_TX':
      return state.transactions.some((t) => t.id === action.payload.id)
        ? state
        : { ...state, transactions: [action.payload, ...state.transactions] };
    case 'SET_BUDGET': {
      const budgets = { ...state.budgets };
      if (action.budget) budgets[action.month] = action.budget;
      else delete budgets[action.month];
      const meta = {
        ...state.meta,
        demoBudgetMonths: (state.meta.demoBudgetMonths ?? []).filter((m) => m !== action.month),
      };
      return { ...state, budgets, meta };
    }
    case 'SET_PREFERENCES':
      return { ...state, preferences: { ...state.preferences, ...action.payload } };
    case 'LOAD_SAMPLE': {
      const budgets = { ...state.budgets };
      const demoBudgetMonths = [...(state.meta.demoBudgetMonths ?? [])];
      if (!budgets[action.month]) {
        budgets[action.month] = action.budget;
        demoBudgetMonths.push(action.month);
      }
      return {
        ...state,
        transactions: [...action.transactions, ...state.transactions.filter((t) => !t.demo)],
        budgets,
        meta: { ...state.meta, demoBudgetMonths },
      };
    }
    case 'REMOVE_SAMPLE': {
      const budgets = { ...state.budgets };
      for (const m of state.meta.demoBudgetMonths ?? []) delete budgets[m];
      return {
        ...state,
        transactions: state.transactions.filter((t) => !t.demo),
        budgets,
        meta: { ...state.meta, demoBudgetMonths: [] },
      };
    }
    case 'IMPORT':
      return { ...state, ...action.payload, meta: { ...state.meta, demoBudgetMonths: [] } };
    case 'RESET':
      return { ...action.payload };
    default:
      return state;
  }
}
