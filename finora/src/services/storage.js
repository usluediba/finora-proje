/**
 * LocalStorage erişim katmanı.
 * - JSON serileştirme
 * - Bozuk veri / erişilemeyen depolama (gizli sekme, kota) durumlarında güvenli geri dönüş
 */

let memoryFallback = {};

function getStore() {
  try {
    const k = '__finora_test__';
    window.localStorage.setItem(k, '1');
    window.localStorage.removeItem(k);
    return window.localStorage;
  } catch {
    return null;
  }
}

export function isStorageAvailable() {
  return getStore() !== null;
}

export function readJSON(key, fallback) {
  const store = getStore();
  try {
    const raw = store ? store.getItem(key) : memoryFallback[key];
    if (raw == null) return fallback;
    return JSON.parse(raw);
  } catch (err) {
    console.warn(`[storage] "${key}" okunamadı, varsayılan kullanılıyor.`, err);
    return fallback;
  }
}

/** @returns {{ ok: boolean, error?: string }} */
export function writeJSON(key, value) {
  const store = getStore();
  try {
    const raw = JSON.stringify(value);
    if (store) store.setItem(key, raw);
    else memoryFallback[key] = raw;
    return { ok: true };
  } catch (err) {
    const quota = err && (err.name === 'QuotaExceededError' || err.code === 22);
    return { ok: false, error: quota ? 'Depolama alanı dolu.' : 'Veri kaydedilemedi.' };
  }
}

export function removeKey(key) {
  const store = getStore();
  try {
    if (store) store.removeItem(key);
    else delete memoryFallback[key];
  } catch {
    /* yoksay */
  }
}

/** Yalnızca testlerde kullanılır */
export function __resetMemoryFallback() {
  memoryFallback = {};
}
