import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="card flex flex-col items-center px-6 py-20 text-center">
      <span className="grid size-14 place-items-center rounded-2xl bg-brand-500/10 text-brand-400">
        <Compass className="size-7" />
      </span>
      <h1 className="mt-5 text-2xl font-bold text-fg">Sayfa bulunamadı</h1>
      <p className="mt-2 max-w-sm text-sm text-muted">Aradığınız sayfa taşınmış veya hiç var olmamış olabilir.</p>
      <Link to="/" className="mt-6 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-500">
        Ana sayfaya dön
      </Link>
    </div>
  );
}
