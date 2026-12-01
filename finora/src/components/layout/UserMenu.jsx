import { useCallback, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, Moon, Settings, Sun, UserRound } from 'lucide-react';
import { useFinance } from '../../hooks/useFinance';
import { useClickOutside } from '../../hooks/useClickOutside';
import { initials } from '../../utils/format';

export default function UserMenu() {
  const { preferences, updatePreferences } = useFinance();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const close = useCallback(() => setOpen(false), []);
  useClickOutside(ref, close, open);
  const dark = preferences.theme === 'dark';

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2.5 rounded-xl border border-line bg-surface py-1.5 pr-2.5 pl-1.5 transition hover:border-brand-500/40"
        aria-expanded={open}
        aria-label="Kullanıcı menüsü"
      >
        <span className="grid size-7 place-items-center rounded-lg bg-gradient-to-br from-brand-500 to-indigo-500 text-xs font-bold text-white">
          {initials(preferences.userName)}
        </span>
        <span className="hidden max-w-32 truncate text-sm font-medium text-fg sm:block">{preferences.userName}</span>
        <ChevronDown className="size-4 text-muted" />
      </button>
      {open && (
        <div className="absolute right-0 z-40 mt-2 w-60 animate-pop-in rounded-2xl border border-line bg-surface p-2 shadow-2xl">
          <div className="flex items-center gap-3 px-3 py-2.5">
            <span className="grid size-9 place-items-center rounded-xl bg-brand-500/15 text-brand-400">
              <UserRound className="size-4.5" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-fg">{preferences.userName}</p>
              <p className="truncate text-xs text-muted">{preferences.email || 'E-posta eklenmedi'}</p>
            </div>
          </div>
          <div className="my-1 h-px bg-line" />
          <button
            type="button"
            onClick={() => updatePreferences({ theme: dark ? 'light' : 'dark' })}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-fg hover:bg-surface-2"
          >
            {dark ? <Sun className="size-4 text-muted" /> : <Moon className="size-4 text-muted" />}
            {dark ? 'Açık temaya geç' : 'Koyu temaya geç'}
          </button>
          <Link
            to="/ayarlar"
            onClick={close}
            className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-fg hover:bg-surface-2"
          >
            <Settings className="size-4 text-muted" /> Profil ve ayarlar
          </Link>
        </div>
      )}
    </div>
  );
}
