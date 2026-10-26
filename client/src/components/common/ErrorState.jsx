const ErrorState = ({ message, onRetry }) => (
  <div
    role="alert"
    className="rounded-xl border border-red-500/30 bg-red-500/10 px-6 py-8 text-center"
  >
    <p className="text-sm text-red-600">{message || 'Unable to load data.'}</p>
    {onRetry && (
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 rounded-lg bg-[var(--sf-accent)] px-4 py-2 text-sm font-medium text-slate-950"
      >
        Retry
      </button>
    )}
  </div>
);

export default ErrorState;
