import { FlaskConical } from 'lucide-react';
import { useFinance } from '../../hooks/useFinance';
import { useToast } from '../../hooks/useToast';

/** Örnek veri yüklüyken her sayfada görünen açık uyarı */
export default function DemoBanner() {
  const { hasDemoData, removeSampleData } = useFinance();
  const toast = useToast();
  if (!hasDemoData) return null;
  return (
    <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm sm:flex-row sm:items-center">
      <FlaskConical className="size-5 shrink-0 text-amber-400" />
      <p className="flex-1 text-fg">
        <strong>Örnek veriler görüntüleniyor.</strong>{' '}
        <span className="text-muted">"Örnek" etiketli kayıtlar gerçek değildir; yalnızca uygulamayı denemeniz içindir.</span>
      </p>
      <button
        type="button"
        onClick={() => {
          removeSampleData();
          toast.success('Örnek veriler kaldırıldı.');
        }}
        className="rounded-lg border border-amber-500/40 px-3 py-1.5 text-xs font-semibold text-amber-700 hover:bg-amber-500/15 dark:text-amber-300"
      >
        Örnek verileri kaldır
      </button>
    </div>
  );
}
