export default function ChartLegend({ items }) {
  return (
    <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
      {items.map((i) => (
        <li key={i.label} className="flex items-center gap-1.5">
          <span className={`${i.line ? 'h-0.5 w-3.5' : 'size-2.5 rounded-sm'}`} style={{ background: i.color }} />
          {i.label}
        </li>
      ))}
    </ul>
  );
}
