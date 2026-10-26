const STYLES = {
  open: 'border-[var(--sf-accent)]/40 text-[var(--sf-accent-strong)] bg-[var(--sf-accent-soft)]',
  investigating: 'border-[var(--sf-info)]/40 text-[var(--sf-info)] bg-blue-500/10',
  resolved: 'border-[var(--sf-border)] text-[var(--sf-muted)] bg-[var(--sf-surface-2)]',
};

const StatusBadge = ({ status = 'open' }) => (
  <span
    className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium capitalize ${
      STYLES[status] || STYLES.open
    }`}
  >
    {status}
  </span>
);

export default StatusBadge;
