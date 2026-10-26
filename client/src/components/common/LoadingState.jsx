const LoadingState = ({ label = 'Loading recorded data…' }) => (
  <div className="grid gap-4" role="status" aria-live="polite">
    <span className="sr-only">{label}</span>
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {[1, 2, 3, 4].map((item) => (
        <div
          key={item}
          className="h-28 animate-pulse rounded-xl border border-[var(--sf-border)] bg-[var(--sf-surface-2)]"
        />
      ))}
    </div>
    <div className="h-72 animate-pulse rounded-xl border border-[var(--sf-border)] bg-[var(--sf-surface-2)]" />
  </div>
);

export default LoadingState;
