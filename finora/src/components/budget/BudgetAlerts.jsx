import { Link } from 'react-router-dom';
import { AlertTriangle, OctagonAlert } from 'lucide-react';

export default function BudgetAlerts({ alerts, max = 3 }) {
  if (!alerts.length) return null;
  const shown = alerts.slice(0, max);
  return (
    <div className="space-y-2" role="alert">
      {shown.map((a) => {
        const danger = a.level === 'danger';
        const Icon = danger ? OctagonAlert : AlertTriangle;
        return (
          <div
            key={a.id}
            className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${
              danger ? 'border-rose-500/30 bg-rose-500/10' : 'border-amber-500/30 bg-amber-500/10'
            }`}
          >
            <Icon className={`mt-0.5 size-4.5 shrink-0 ${danger ? 'text-rose-400' : 'text-amber-400'}`} />
            <p className="text-fg">
              <strong className="font-semibold">{a.title}.</strong> <span className="text-muted">{a.message}</span>
            </p>
          </div>
        );
      })}
      {alerts.length > max && (
        <Link to="/butce" className="inline-block px-1 text-xs font-medium text-brand-400 hover:text-brand-300">
          +{alerts.length - max} uyarı daha — bütçeyi görüntüle
        </Link>
      )}
    </div>
  );
}
