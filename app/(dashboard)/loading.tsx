export default function DashboardLoading() {
  return (
    <div aria-busy="true" aria-label="Loading">
      <div className="h-8 w-40 animate-pulse rounded-lg bg-surface-muted" />
      <div className="mt-2 h-4 w-24 animate-pulse rounded bg-surface-muted" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {[0, 1].map((i) => (
          <div
            key={i}
            className="h-36 animate-pulse rounded-2xl border border-border bg-surface-muted"
          />
        ))}
      </div>
    </div>
  );
}
