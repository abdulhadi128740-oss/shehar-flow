const STYLES = {
  critical: 'bg-red-500/15 text-red-500 border-red-500/30',
  high: 'bg-orange-500/15 text-orange-600 border-orange-500/30',
  medium: 'bg-amber-500/15 text-amber-700 border-amber-500/30',
  low: 'bg-sky-500/15 text-sky-700 border-sky-500/30',
};

const SeverityBadge = ({ severity = 'medium' }) => (
  <span
    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium capitalize ${
      STYLES[severity] || STYLES.medium
    }`}
  >
    <span
      className={`h-1.5 w-1.5 rounded-full ${
        severity === 'critical'
          ? 'bg-red-500'
          : severity === 'high'
            ? 'bg-orange-500'
            : severity === 'medium'
              ? 'bg-amber-500'
              : 'bg-sky-500'
      }`}
      aria-hidden="true"
    />
    {severity}
  </span>
);

export default SeverityBadge;
