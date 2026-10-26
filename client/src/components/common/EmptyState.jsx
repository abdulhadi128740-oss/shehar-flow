const EmptyState = ({ title, description, action }) => (
  <div className="rounded-xl border border-dashed border-[var(--sf-border)] bg-[var(--sf-surface)] px-6 py-12 text-center">
    <h3 className="text-base font-medium text-[var(--sf-text)]">{title}</h3>
    {description && (
      <p className="mx-auto mt-2 max-w-md text-sm text-[var(--sf-muted)]">{description}</p>
    )}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export default EmptyState;
