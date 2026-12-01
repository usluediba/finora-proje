import { getCategoriesByType, LIMITS, TRANSACTION_TYPES } from './constants';
import { addDays, isValidDateKey, todayKey } from './date';
import { parseAmount } from './format';

/**
 * İşlem formu doğrulaması.
 * @returns {{ valid: boolean, errors: Record<string,string>, values: object }}
 */
export function validateTransaction(input) {
  const errors = {};
  const type = input.type;
  const amount = parseAmount(input.amount);
  const description = (input.description ?? '').trim();
  const date = input.date;

  if (!Object.values(TRANSACTION_TYPES).includes(type)) {
    errors.type = 'İşlem türü seçin.';
  }

  if (input.amount === '' || input.amount == null) {
    errors.amount = 'Tutar zorunludur.';
  } else if (!Number.isFinite(amount)) {
    errors.amount = 'Geçerli bir sayı girin (ör. 1250,50).';
  } else if (amount <= 0) {
    errors.amount = "Tutar 0'dan büyük olmalıdır.";
  } else if (amount > LIMITS.MAX_AMOUNT) {
    errors.amount = 'Tutar çok yüksek.';
  } else if (Math.round(amount * 100) / 100 !== amount) {
    errors.amount = 'En fazla 2 ondalık basamak girilebilir.';
  }

  const allowed = getCategoriesByType(type).map((c) => c.id);
  if (!input.category) {
    errors.category = 'Kategori seçin.';
  } else if (!allowed.includes(input.category)) {
    errors.category = 'Bu kategori seçilen işlem türüne ait değil.';
  }

  if (!description) {
    errors.description = 'Açıklama zorunludur.';
  } else if (description.length < 2) {
    errors.description = 'Açıklama en az 2 karakter olmalıdır.';
  } else if (description.length > LIMITS.MAX_DESCRIPTION) {
    errors.description = `Açıklama en fazla ${LIMITS.MAX_DESCRIPTION} karakter olabilir.`;
  }

  if (!date) {
    errors.date = 'Tarih zorunludur.';
  } else if (!isValidDateKey(date)) {
    errors.date = 'Geçerli bir tarih girin.';
  } else if (date < LIMITS.MIN_DATE) {
    errors.date = '2000 yılından önceki tarihler desteklenmez.';
  } else if (date > addDays(todayKey(), 365)) {
    errors.date = 'Tarih en fazla 1 yıl ileride olabilir.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    values: { type, amount, category: input.category, description, date },
  };
}

/** Bütçe tutarı doğrulaması — boş değer "bütçe yok" anlamına gelir */
export function validateBudgetAmount(raw, { required = false } = {}) {
  if (raw === '' || raw == null) {
    return required ? { valid: false, error: 'Bütçe tutarı zorunludur.' } : { valid: true, value: 0 };
  }
  const value = parseAmount(String(raw));
  if (!Number.isFinite(value)) return { valid: false, error: 'Geçerli bir sayı girin.' };
  if (value < 0) return { valid: false, error: 'Negatif olamaz.' };
  if (value > LIMITS.MAX_AMOUNT) return { valid: false, error: 'Tutar çok yüksek.' };
  return { valid: true, value: Math.round(value * 100) / 100 };
}

export function validatePreferences(prefs) {
  const errors = {};
  const name = (prefs.userName ?? '').trim();
  if (!name) errors.userName = 'Ad zorunludur.';
  else if (name.length > LIMITS.MAX_NAME) errors.userName = `En fazla ${LIMITS.MAX_NAME} karakter.`;
  const email = (prefs.email ?? '').trim();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Geçerli bir e-posta girin.';
  const t = Number(prefs.budgetWarningThreshold);
  if (!Number.isFinite(t) || t < 50 || t > 100) errors.budgetWarningThreshold = '50 ile 100 arasında olmalı.';
  return { valid: Object.keys(errors).length === 0, errors };
}
