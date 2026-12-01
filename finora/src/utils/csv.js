import { getCategory, TYPE_LABELS } from './constants';

const escape = (v) => {
  const s = String(v ?? '');
  return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/** İşlemleri Excel uyumlu (noktalı virgül ayraçlı, BOM'lu) CSV metnine çevirir */
export function transactionsToCsv(transactions) {
  const header = ['Tarih', 'Tür', 'Kategori', 'Açıklama', 'Tutar'];
  const rows = transactions.map((t) => [
    t.date,
    TYPE_LABELS[t.type],
    getCategory(t.category).label,
    t.description,
    t.amount.toFixed(2).replace('.', ','),
  ]);
  return '﻿' + [header, ...rows].map((r) => r.map(escape).join(';')).join('\n');
}

export function downloadFile(content, filename, mime = 'text/plain') {
  const blob = new Blob([content], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
