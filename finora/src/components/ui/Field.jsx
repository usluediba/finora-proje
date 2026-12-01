import { useId } from 'react';

/** Etiket + hata mesajı sarmalayıcısı. children bir render fonksiyonudur: ({ id, describedBy, invalid }) */
export default function Field({ label, error, hint, children, className = '' }) {
  const id = useId();
  const errId = `${id}-err`;
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="label">
          {label}
        </label>
      )}
      {children({ id, describedBy: error ? errId : undefined, invalid: Boolean(error) })}
      {error ? (
        <p id={errId} className="mt-1.5 text-xs text-rose-400">
          {error}
        </p>
      ) : (
        hint && <p className="mt-1.5 text-xs text-muted">{hint}</p>
      )}
    </div>
  );
}
