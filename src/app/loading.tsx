export default function Loading() {
  return (
    <div className="space-y-4">
      <div className="surface-card h-28 animate-pulse rounded-3xl bg-[var(--surface-muted)]" />
      <div className="surface-card h-44 animate-pulse rounded-2xl bg-[var(--surface-muted)]" />
      <div className="surface-card h-36 animate-pulse rounded-2xl bg-[var(--surface-muted)]" />
    </div>
  );
}
