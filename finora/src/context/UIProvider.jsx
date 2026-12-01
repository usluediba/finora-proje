import { useCallback, useMemo, useState } from 'react';
import { UIContext } from './contexts';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import TransactionForm from '../components/transactions/TransactionForm';
import { useFinance } from '../hooks/useFinance';
import { useToast } from '../hooks/useToast';
import { formatDate } from '../utils/format';

export default function UIProvider({ children }) {
  const { addTransaction, updateTransaction, deleteTransaction, restoreTransaction, fmt } = useFinance();
  const toast = useToast();
  const [editor, setEditor] = useState(null); // { mode: 'create'|'edit', type?, transaction? }
  const [toDelete, setToDelete] = useState(null);

  const openCreate = useCallback((type = 'expense') => setEditor({ mode: 'create', type, key: Date.now() }), []);
  const openEdit = useCallback((transaction) => setEditor({ mode: 'edit', transaction, key: transaction.id }), []);
  const closeEditor = useCallback(() => setEditor(null), []);
  const confirmDelete = useCallback((tx) => setToDelete(tx), []);

  const handleSubmit = (values) => {
    if (editor.mode === 'edit') {
      updateTransaction(editor.transaction.id, values, editor.transaction);
      toast.success('İşlem güncellendi.');
    } else {
      addTransaction(values);
      toast.success(values.type === 'income' ? 'Gelir eklendi.' : 'Gider eklendi.');
    }
    setEditor(null);
  };

  const handleDelete = () => {
    const tx = toDelete;
    deleteTransaction(tx.id);
    setToDelete(null);
    toast.info('İşlem silindi.', { action: { label: 'Geri al', onClick: () => restoreTransaction(tx) }, duration: 6000 });
  };

  const value = useMemo(() => ({ openCreate, openEdit, confirmDelete }), [openCreate, openEdit, confirmDelete]);

  const title =
    editor?.mode === 'edit' ? 'İşlemi düzenle' : editor?.type === 'income' ? 'Yeni gelir ekle' : 'Yeni gider ekle';

  return (
    <UIContext.Provider value={value}>
      {children}
      <Modal
        open={Boolean(editor)}
        onClose={closeEditor}
        title={title}
        description={editor?.mode === 'edit' ? 'İşlem bilgilerini güncelleyin.' : 'İşlem bilgilerini girin. Tüm alanlar zorunludur.'}
      >
        {editor && (
          <TransactionForm
            key={editor.key}
            transaction={editor.transaction}
            defaultType={editor.type}
            onSubmit={handleSubmit}
            onCancel={closeEditor}
          />
        )}
      </Modal>
      <ConfirmDialog
        open={Boolean(toDelete)}
        title="İşlemi sil"
        confirmLabel="Sil"
        onCancel={() => setToDelete(null)}
        onConfirm={handleDelete}
        message={
          toDelete && (
            <>
              <strong className="text-fg">{toDelete.description}</strong> ({fmt(toDelete.amount)},{' '}
              {formatDate(toDelete.date)}) kalıcı olarak silinecek. Bu işlemi onaylıyor musunuz?
            </>
          )
        }
      />
    </UIContext.Provider>
  );
}
