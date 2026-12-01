import { useContext } from 'react';
import { UIContext } from '../context/contexts';

/** İşlem ekleme/düzenleme modalı ve silme onayı gibi global UI aksiyonları */
export function useUI() {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error('useUI, UIProvider içinde kullanılmalı.');
  return ctx;
}
