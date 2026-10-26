import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line,
  CartesianGrid,
} from 'recharts';
import { useTheme } from '../../context/ThemeContext';
import { formatType } from '../../lib/format';
import EmptyState from '../common/EmptyState';

const SEVERITY_COLORS = {
  critical: '#ef4444',
  high: '#f59e0b',
  medium: '#eab308',
  low: '#3b82f6',
};

const Analytics = ({ analytics, hotspots }) => {
  const { theme } = useTheme();
  const axis = theme === 'dark' ? '#9ca3af' : '#64748b';
  const tooltipStyle = {
    backgroundColor: theme === 'dark' ? '#1f2937' : '#ffffff',
    border: '1px solid ' + (theme === 'dark' ? '#374151' : '#e2e8f0'),
    borderRadius: '8px',
    color: theme === 'dark' ? '#f9fafb' : '#0f172a',
  };

  const derivedByType = analytics?.byType?.length
    ? analytics.byType.map((row) => ({ ...row, name: formatType(row.name) }))
    : [
        {
          name: 'Motorcycle conflict',
          value: hotspots.filter((h) => h.type === 'motorcycle_conflict').length,
        },
        {
          name: 'Encroachment',
          value: hotspots.filter((h) => h.type === 'encroachment').length,
        },
        {
          name: 'Delivery impact',
          value: hotspots.filter((h) => h.type === 'delivery_impact').length,
        },
      ];

  const derivedBySeverity = analytics?.bySeverity?.length
    ? analytics.bySeverity
    : ['critical', 'high', 'medium', 'low'].map((s) => ({
        name: s,
        value: hotspots.filter((h) => h.severity === s).length,
      }));

  const overTime = analytics?.overTime || [];
  const topLocations = analytics?.topLocations || [];
  const hasData = (hotspots?.length || 0) > 0 || (analytics?.total || 0) > 0;

  if (!hasData) {
    return (
      <EmptyState
        title="No recorded hotspots for this view"
        description="Charts appear after matching records are available. Try another city or clear filters."
      />
    );
  }

  return (
    <div className="space-y-6">
      <p className="text-sm text-[var(--sf-muted)]">
        {analytics?.dateFieldNote ||
          'Charts use the timestamp when each hotspot record was created, not a separate incident-occurred time.'}
      </p>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-[var(--sf-border)] bg-[var(--sf-surface)] p-4">
          <h3 className="mb-3 text-sm font-medium">Records by category</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={derivedByType}>
              <XAxis dataKey="name" stroke={axis} fontSize={12} />
              <YAxis stroke={axis} fontSize={12} allowDecimals={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="value" fill="#14b8a6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="rounded-xl border border-[var(--sf-border)] bg-[var(--sf-surface)] p-4">
          <h3 className="mb-3 text-sm font-medium">Records by severity</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={derivedBySeverity.filter((d) => d.value > 0)}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={80}
                label
              >
                {derivedBySeverity.map((entry) => (
                  <Cell
                    key={entry.name}
                    fill={SEVERITY_COLORS[entry.name] || '#64748b'}
                  />
                ))}
              </Pie>
              <Legend />
              <Tooltip contentStyle={tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="rounded-xl border border-[var(--sf-border)] bg-[var(--sf-surface)] p-4">
        <h3 className="mb-3 text-sm font-medium">Records created over time</h3>
        {overTime.length === 0 ? (
          <p className="text-sm text-[var(--sf-muted)]">No time-series points for this filter set.</p>
        ) : (
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={overTime}>
              <CartesianGrid strokeDasharray="3 3" stroke={axis} opacity={0.3} />
              <XAxis dataKey="date" stroke={axis} fontSize={12} />
              <YAxis stroke={axis} fontSize={12} allowDecimals={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Line type="monotone" dataKey="value" stroke="#14b8a6" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
      {topLocations.length > 0 && (
        <div className="rounded-xl border border-[var(--sf-border)] bg-[var(--sf-surface)] p-4">
          <h3 className="mb-1 text-sm font-medium">Locations with the most recorded reports</h3>
          <p className="mb-3 text-xs text-[var(--sf-muted)]">
            {analytics?.rankingNote ||
              'Ranked by count of matching records. This is not an objective danger score.'}
          </p>
          <ol className="space-y-2">
            {topLocations.map((row, index) => (
              <li
                key={`${row.location}-${row.city}`}
                className="flex items-center justify-between gap-3 rounded-lg border border-[var(--sf-border)] px-3 py-2 text-sm"
              >
                <span>
                  {index + 1}. {row.location}{' '}
                  <span className="text-[var(--sf-muted)]">({row.city})</span>
                </span>
                <span className="tabular-nums">{row.count}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
};

export default Analytics;
