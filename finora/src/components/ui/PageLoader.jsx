export default function PageLoader() {
  return (
    <div className="grid min-h-64 place-items-center" role="status" aria-label="Yükleniyor">
      <span className="size-8 animate-spin rounded-full border-2 border-brand-500/30 border-t-brand-500" />
    </div>
  );
}
