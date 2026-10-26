const MetricCard = ({ label, value, hint }) => (
  <article className="rounded-xl border border-[var(--sf-border)] bg-[var(--sf-surface)] p-4 shadow-[var(--sf-shadow)]">
    <p className="text-sm text-[var(--sf-muted)]">{label}</p>
    <p className="mt-2 text-3xl font-semibold tabular-nums text-[var(--sf-text)]">{value}</p>
    {hint && <p className="mt-2 text-xs text-[var(--sf-muted)]">{hint}</p>}
  </article>
);

export default MetricCard;
