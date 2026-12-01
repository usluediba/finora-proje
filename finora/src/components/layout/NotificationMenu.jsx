import { useCallback, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Bell, CheckCircle2, OctagonAlert } from 'lucide-react';
import { useBudgetStatus } from '../../hooks/useBudgetStatus';
import { useClickOutside } from '../../hooks/useClickOutside';

export default function NotificationMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const close = useCallback(() => setOpen(false), []);
  useClickOutside(ref, close, open);
  const { alerts, budget } = useBudgetStatus();

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="relative grid size-10 place-items-center rounded-xl border border-line bg-surface text-muted transition hover:text-fg"
        aria-label={`Bildirimler${alerts.length ? ` (${alerts.length} uyarı)` : ''}`}
        aria-expanded={open}
      >
        <Bell className="size-4.5" />
        {alerts.length > 0 && (
          <span className="absolute -top-1 -right-1 grid size-5 place-items-center rounded-full bg-rose-500 text-[10px] font-bold text-white">
            {alerts.length}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 z-40 mt-2 w-80 max-w-[calc(100vw-2rem)] animate-pop-in rounded-2xl border border-line bg-surface p-2 shadow-2xl">
          <p className="px-3 py-2 text-xs font-semibold text-muted">Bütçe bildirimleri</p>
          {alerts.length === 0 ? (
            <div className="flex items-start gap-3 rounded-xl px-3 py-3 text-sm">
              <CheckCircle2 className="mt-0.5 size-4.5 text-emerald-400" />
              <div>
                <p className="font-medium text-fg">Her şey yolunda</p>
                <p className="text-xs text-muted">
                  {budget ? 'Bu ay hiçbir bütçe sınırına yaklaşılmadı.' : 'Uyarı almak için bu ay için bir bütçe belirleyin.'}
                </p>
              </div>
            </div>
          ) : (
            <ul className="max-h-80 overflow-y-auto">
              {alerts.map((a) => (
                <li key={a.id} className="flex items-start gap-3 rounded-xl px-3 py-2.5 text-sm hover:bg-surface-2">
                  {a.level === 'danger' ? (
                    <OctagonAlert className="mt-0.5 size-4.5 shrink-0 text-rose-400" />
                  ) : (
                    <AlertTriangle className="mt-0.5 size-4.5 shrink-0 text-amber-400" />
                  )}
                  <div>
                    <p className="font-medium text-fg">{a.title}</p>
                    <p className="text-xs text-muted">{a.message}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <Link
            to="/butce"
            onClick={close}
            className="mt-1 block rounded-xl px-3 py-2 text-center text-xs font-semibold text-brand-400 hover:bg-brand-500/10"
          >
            Bütçeyi yönet
          </Link>
        </div>
      )}
    </div>
  );
}
