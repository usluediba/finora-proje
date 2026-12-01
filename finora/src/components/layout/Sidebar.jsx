import { NavLink } from 'react-router-dom';
import { Plus, X } from 'lucide-react';
import Logo from './Logo';
import { NAV_ITEMS } from './navigation';
import { useUI } from '../../hooks/useUI';
import { useBudgetStatus } from '../../hooks/useBudgetStatus';
import ProgressBar from '../ui/ProgressBar';
import { useFinance } from '../../hooks/useFinance';
import { formatPercent } from '../../utils/format';

function SidebarContent({ onNavigate }) {
  const { openCreate } = useUI();
  const { fmt } = useFinance();
  const { status } = useBudgetStatus();

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center px-5">
        <Logo onClick={onNavigate} />
      </div>

      <div className="px-4 pt-2">
        <button
          type="button"
          onClick={() => {
            openCreate('expense');
            onNavigate?.();
          }}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-500"
        >
          <Plus className="size-4" /> Yeni İşlem
        </button>
      </div>

      <nav className="mt-6 flex-1 space-y-1 px-3" aria-label="Ana menü">
        <p className="px-3 pb-2 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">Menü</p>
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                isActive
                  ? 'bg-white/8 text-white shadow-[inset_3px_0_0_0_var(--color-brand-500)]'
                  : 'text-slate-400 hover:bg-white/5 hover:text-white'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon className={`size-4.5 ${isActive ? 'text-brand-400' : ''}`} />
                {label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="m-4 rounded-2xl border border-white/8 bg-white/[0.03] p-4">
        <p className="text-xs font-medium text-slate-400">Bu ayki bütçe</p>
        {status.total ? (
          <>
            <p className="mt-1 text-sm font-semibold text-white">
              {fmt(status.spent)} <span className="font-normal text-slate-500">/ {fmt(status.total)}</span>
            </p>
            <ProgressBar className="mt-3 bg-white/10" percent={status.percent} status={status.status} label="Bütçe kullanımı" />
            <p className="mt-2 text-[11px] text-slate-500">{formatPercent(status.percent, 0)} kullanıldı</p>
          </>
        ) : (
          <NavLink to="/butce" onClick={onNavigate} className="mt-1 block text-sm font-medium text-brand-400 hover:text-brand-300">
            Bütçe belirleyin →
          </NavLink>
        )}
      </div>
    </div>
  );
}

export default function Sidebar({ mobileOpen, onClose }) {
  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-white/5 bg-sidebar lg:block">
        <SidebarContent />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Menü">
          <div className="absolute inset-0 animate-fade-in bg-navy-900/70 backdrop-blur-sm" onClick={onClose} />
          <aside className="relative h-full w-72 max-w-[85%] animate-slide-in bg-sidebar shadow-2xl">
            <button
              type="button"
              onClick={onClose}
              className="absolute top-4 right-3 rounded-lg p-1.5 text-slate-400 hover:bg-white/5 hover:text-white"
              aria-label="Menüyü kapat"
            >
              <X className="size-5" />
            </button>
            <SidebarContent onNavigate={onClose} />
          </aside>
        </div>
      )}
    </>
  );
}
