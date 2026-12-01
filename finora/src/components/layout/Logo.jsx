import { Link } from 'react-router-dom';

export default function Logo({ onClick }) {
  return (
    <Link to="/" onClick={onClick} className="flex items-center gap-2.5" aria-label="FINORA ana sayfa">
      <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-indigo-500 shadow-lg shadow-brand-900/40">
        <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
          <path d="M7 19V5h10v3H10.5v2.6H16v3h-5.5V19z" fill="#fff" />
        </svg>
      </span>
      <span className="text-lg font-extrabold tracking-[0.14em] text-white">FINORA</span>
    </Link>
  );
}
