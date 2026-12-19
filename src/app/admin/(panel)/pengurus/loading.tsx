export default function Loading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-9 w-56 rounded-xl bg-brand-100/70" />
      <div className="h-11 w-full rounded-xl bg-brand-100/50" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-28 rounded-[var(--radius-card)] bg-white ring-1 ring-brand-100" />
        ))}
      </div>
    </div>
  );
}
