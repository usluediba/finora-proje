/**
 * Tarih yardımcıları. Tarihler uygulama içinde yerel saat diliminde
 * "YYYY-MM-DD" metni, aylar ise "YYYY-MM" anahtarı olarak tutulur.
 * Böylece saat dilimi kaymaları (UTC dönüşümü) yaşanmaz.
 */

const pad = (n) => String(n).padStart(2, '0');

export function toDateKey(date = new Date()) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function todayKey() {
  return toDateKey(new Date());
}

export function toMonthKey(input = new Date()) {
  if (typeof input === 'string') return input.slice(0, 7);
  return `${input.getFullYear()}-${pad(input.getMonth() + 1)}`;
}

export function currentMonthKey() {
  return toMonthKey(new Date());
}

/** "YYYY-MM-DD" metnini yerel Date nesnesine çevirir */
export function parseDateKey(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function isValidDateKey(key) {
  if (typeof key !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(key)) return false;
  const d = parseDateKey(key);
  return toDateKey(d) === key;
}

/** Ay anahtarına n ay ekler (negatif olabilir) */
export function addMonths(monthKey, n) {
  const [y, m] = monthKey.split('-').map(Number);
  const d = new Date(y, m - 1 + n, 1);
  return toMonthKey(d);
}

/** Bitiş ayı dahil son `count` ayın anahtarlarını eskiden yeniye döndürür */
export function lastMonths(count, endMonthKey = currentMonthKey()) {
  return Array.from({ length: count }, (_, i) => addMonths(endMonthKey, i - count + 1));
}

export function addDays(dateKey, n) {
  const d = parseDateKey(dateKey);
  d.setDate(d.getDate() + n);
  return toDateKey(d);
}

export function startOfMonthKey(monthKey) {
  return `${monthKey}-01`;
}

export function endOfMonthKey(monthKey) {
  const [y, m] = monthKey.split('-').map(Number);
  return toDateKey(new Date(y, m, 0));
}

export function daysInMonth(monthKey) {
  const [y, m] = monthKey.split('-').map(Number);
  return new Date(y, m, 0).getDate();
}
