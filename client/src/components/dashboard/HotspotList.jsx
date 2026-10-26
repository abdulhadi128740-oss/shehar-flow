import SeverityBadge from '../common/SeverityBadge';
import StatusBadge from '../common/StatusBadge';
import { formatDateTime, formatType } from '../../lib/format';

const HotspotList = ({
  hotspots,
  selectedId,
  onSelect,
  user,
  onStatusChange,
  onDelete,
}) => (
  <div className="space-y-3">
    {hotspots.map((spot) => (
      <article
        key={spot._id}
        className={`rounded-xl border p-4 transition ${
          selectedId === spot._id
            ? 'border-[var(--sf-accent)] bg-[var(--sf-accent-soft)]'
            : 'border-[var(--sf-border)] bg-[var(--sf-surface)]'
        }`}
      >
        <button
          type="button"
          onClick={() => onSelect?.(spot)}
          className="w-full text-left"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-semibold">{spot.title}</h3>
              <p className="mt-1 text-sm text-[var(--sf-muted)]">{spot.location}</p>
            </div>
            <SeverityBadge severity={spot.severity} />
          </div>
          <p className="mt-2 text-sm text-[var(--sf-muted)]">{spot.description}</p>
        </button>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--sf-border)] pt-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--sf-muted)]">
            <span>{formatType(spot.type)}</span>
            <StatusBadge status={spot.status || 'open'} />
            {spot.isDemo && (
              <span className="rounded-full border border-[var(--sf-border)] px-2 py-0.5">
                Sample record
              </span>
            )}
            <span>Created {formatDateTime(spot.createdAt)}</span>
          </div>
          <div className="flex items-center gap-2">
            {(user?.role === 'admin' || user?.role === 'operator') && (
              <label className="sr-only" htmlFor={`status-${spot._id}`}>
                Status for {spot.title}
              </label>
            )}
            {(user?.role === 'admin' || user?.role === 'operator') && (
              <select
                id={`status-${spot._id}`}
                value={spot.status || 'open'}
                onChange={(e) => onStatusChange(spot._id, e.target.value)}
                className="rounded border border-[var(--sf-border)] bg-[var(--sf-bg)] px-2 py-1 text-xs"
              >
                <option value="open">Open</option>
                <option value="investigating">Investigating</option>
                <option value="resolved">Resolved</option>
              </select>
            )}
            {user?.role === 'admin' && (
              <button
                type="button"
                onClick={() => onDelete(spot._id)}
                className="text-xs text-red-500 hover:underline"
              >
                Deactivate
              </button>
            )}
          </div>
        </div>
      </article>
    ))}
  </div>
);

export default HotspotList;
