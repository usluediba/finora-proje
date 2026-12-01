import { Pencil, Trash2 } from 'lucide-react';
import { useUI } from '../../hooks/useUI';

export default function TransactionActions({ transaction }) {
  const { openEdit, confirmDelete } = useUI();
  return (
    <div className="flex items-center justify-end gap-1">
      <button
        type="button"
        onClick={() => openEdit(transaction)}
        className="rounded-lg p-2 text-muted transition hover:bg-brand-500/10 hover:text-brand-400"
        aria-label={`${transaction.description} işlemini düzenle`}
        title="Düzenle"
      >
        <Pencil className="size-4" />
      </button>
      <button
        type="button"
        onClick={() => confirmDelete(transaction)}
        className="rounded-lg p-2 text-muted transition hover:bg-rose-500/10 hover:text-rose-400"
        aria-label={`${transaction.description} işlemini sil`}
        title="Sil"
      >
        <Trash2 className="size-4" />
      </button>
    </div>
  );
}
