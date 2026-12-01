import { useLocation } from 'react-router-dom';
import { Menu, Plus } from 'lucide-react';
import NotificationMenu from './NotificationMenu';
import UserMenu from './UserMenu';
import { NAV_ITEMS } from './navigation';
import { useUI } from '../../hooks/useUI';
import { useFinance } from '../../hooks/useFinance';

function greeting() {
  const h = new Date().getHours();
  if (h < 6) return 'İyi geceler';
  if (h < 12) return 'Günaydın';
  if (h < 18) return 'İyi günler';
  return 'İyi akşamlar';
}

export default function Topbar({ onMenu }) {
  const { pathname } = useLocation();
  const { openCreate } = useUI();
  const { preferences } = useFinance();
  const current = NAV_ITEMS.find((n) => (n.end ? pathname === n.to : pathname.startsWith(n.to)));
  const firstName = preferences.userName.split(' ')[0];

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-bg/80 backdrop-blur-md">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onMenu}
          className="grid size-10 place-items-center rounded-xl border border-line bg-surface text-muted hover:text-fg lg:hidden"
          aria-label="Menüyü aç"
        >
          <Menu className="size-5" />
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-fg">{current?.label ?? 'FINORA'}</p>
          <p className="hidden truncate text-xs text-muted sm:block">
            {greeting()}, {firstName} 👋
          </p>
        </div>
        <button
          type="button"
          onClick={() => openCreate('expense')}
          className="hidden h-10 items-center gap-2 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white transition hover:bg-brand-500 sm:inline-flex"
        >
          <Plus className="size-4" /> İşlem ekle
        </button>
        <NotificationMenu />
        <UserMenu />
      </div>
    </header>
  );
}
