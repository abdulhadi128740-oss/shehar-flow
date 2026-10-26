import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { io } from 'socket.io-client';
import { useAuth } from '../context/AuthContext';
import {
  getHotspots,
  getAlerts,
  deleteHotspot,
  updateHotspot,
  getActivities,
  getHotspotSummary,
} from '../api/dashboard';
import MapView from '../components/map/MapView';
import CreateHotspotForm from '../components/dashboard/CreateHotspotForm';
import Analytics from '../components/dashboard/Analytics';
import HotspotList from '../components/dashboard/HotspotList';
import PageHeader from '../components/common/PageHeader';
import MetricCard from '../components/common/MetricCard';
import LoadingState from '../components/common/LoadingState';
import ErrorState from '../components/common/ErrorState';
import EmptyState from '../components/common/EmptyState';
import cities from '../data/cities';
import api from '../api/axios';
import { SOCKET_URL } from '../config';
import { formatDateTime } from '../lib/format';

const fieldClass =
  'w-full rounded-lg border border-[var(--sf-border)] bg-[var(--sf-bg)] px-3 py-2 text-sm';

const Dashboard = () => {
  const { user } = useAuth();
  const [hotspots, setHotspots] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [activities, setActivities] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [live, setLive] = useState(false);
  const [refreshToken, setRefreshToken] = useState(0);
  const [selectedId, setSelectedId] = useState(null);
  const [selectedCity, setSelectedCity] = useState(
    () => localStorage.getItem('shehar_city') || 'karachi'
  );
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const cityInfo = cities.find((c) => c.id === selectedCity) || cities[0];

  const filteredHotspots = useMemo(() => {
    return hotspots.filter((h) => {
      const q = search.trim().toLowerCase();
      const searchMatch =
        !q ||
        h.title?.toLowerCase().includes(q) ||
        h.location?.toLowerCase().includes(q) ||
        h.description?.toLowerCase().includes(q);
      const typeMatch = typeFilter === 'all' || h.type === typeFilter;
      const severityMatch = severityFilter === 'all' || h.severity === severityFilter;
      const statusMatch = statusFilter === 'all' || (h.status || 'open') === statusFilter;
      return searchMatch && typeMatch && severityMatch && statusMatch;
    });
  }, [hotspots, search, typeFilter, severityFilter, statusFilter]);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const [hotspotData, alertsData, activitiesData, summaryData] = await Promise.all([
          getHotspots({ city: selectedCity, limit: 100 }),
          getAlerts(),
          getActivities({ city: selectedCity }),
          getHotspotSummary(),
        ]);
        if (cancelled) return;
        setHotspots(hotspotData.items || []);
        setAlerts(alertsData);
        setActivities(activitiesData);
        setSummary(summaryData);
        setError('');
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.message || 'Failed to load recorded hotspot data.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [selectedCity, refreshToken]);

  useEffect(() => {
    const socket = io(SOCKET_URL, { transports: ['websocket', 'polling'] });
    socket.on('connect', () => setLive(true));
    socket.on('disconnect', () => setLive(false));
    socket.on('connect_error', () => setLive(false));
    socket.on('hotspot:changed', () => setRefreshToken((value) => value + 1));
    return () => socket.disconnect();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Deactivate this recorded hotspot?')) return;
    try {
      await deleteHotspot(id);
      setRefreshToken((value) => value + 1);
    } catch {
      setError('Failed to deactivate hotspot');
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await updateHotspot(id, { status });
      setRefreshToken((value) => value + 1);
    } catch {
      setError('Failed to update status');
    }
  };

  const handleCityChange = async (e) => {
    const value = e.target.value;
    setSelectedCity(value);
    localStorage.setItem('shehar_city', value);
    if (user?.role !== 'admin') {
      try {
        await api.put('/users/me/city', { city: value });
      } catch {
        /* city preference is still stored locally */
      }
    }
  };

  const resetFilters = () => {
    setSearch('');
    setTypeFilter('all');
    setSeverityFilter('all');
    setStatusFilter('all');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Monitor"
        title="Recorded hotspot overview"
        description={`${cityInfo.name} reporting context. Metrics below come from stored hotspot records, not live congestion or travel times.`}
        actions={
          <span className={`rounded-full border px-3 py-1 text-xs ${
            live
              ? 'border-teal-500/40 text-teal-600'
              : 'border-[var(--sf-border)] text-[var(--sf-muted)]'
          }`}>
            {live ? 'Record updates connected' : 'Record updates offline'}
          </span>
        }
      />

      <section className="flex flex-col justify-between gap-4 rounded-xl border border-[var(--sf-border)] bg-[var(--sf-surface)] p-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-[var(--sf-muted)]">
            {user?.role === 'admin' ? 'Operating city' : 'Your city context'}
          </p>
          <p className="text-lg font-semibold">{cityInfo.name}</p>
        </div>
        <label className="text-sm">
          <span className="mb-1 block text-[var(--sf-muted)]">City</span>
          <select value={selectedCity} onChange={handleCityChange} className={`${fieldClass} min-w-[200px]`}>
            {cities.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
      </section>

      <section className="rounded-xl border border-[var(--sf-border)] bg-[var(--sf-surface)] p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <label className="text-xs text-[var(--sf-muted)]">
            Search
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Title or location"
              className={`${fieldClass} mt-1`}
            />
          </label>
          <label className="text-xs text-[var(--sf-muted)]">
            Category
            <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className={`${fieldClass} mt-1`}>
              <option value="all">All categories</option>
              <option value="motorcycle_conflict">Motorcycle conflict</option>
              <option value="encroachment">Encroachment</option>
              <option value="delivery_impact">Delivery impact</option>
            </select>
          </label>
          <label className="text-xs text-[var(--sf-muted)]">
            Severity
            <select value={severityFilter} onChange={(e) => setSeverityFilter(e.target.value)} className={`${fieldClass} mt-1`}>
              <option value="all">All severities</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </label>
          <label className="text-xs text-[var(--sf-muted)]">
            Status
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={`${fieldClass} mt-1`}>
              <option value="all">All statuses</option>
              <option value="open">Open</option>
              <option value="investigating">Investigating</option>
              <option value="resolved">Resolved</option>
            </select>
          </label>
          <div className="flex items-end">
            <button type="button" onClick={resetFilters} className="w-full rounded-lg border border-[var(--sf-border)] px-3 py-2 text-sm">
              Reset filters
            </button>
          </div>
        </div>
      </section>

      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error} onRetry={() => setRefreshToken((value) => value + 1)} />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <MetricCard
              label="Matching this view"
              value={filteredHotspots.length}
              hint={`Filtered records in ${cityInfo.name}`}
            />
            <MetricCard
              label="Open in this view"
              value={filteredHotspots.filter((h) => (h.status || 'open') === 'open').length}
              hint="Status is a workflow field, not live road condition"
            />
            <MetricCard
              label="High-severity in this view"
              value={filteredHotspots.filter((h) => h.severity === 'high' || h.severity === 'critical').length}
              hint="High and critical recorded reports"
            />
            <MetricCard
              label="All recorded hotspots"
              value={summary?.total ?? '—'}
              hint={`${summary?.citiesRepresented ?? 0} cities in the database`}
            />
          </div>

          <section className="rounded-xl border border-[var(--sf-border)] bg-[var(--sf-surface)] p-5">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">Map of recorded hotspots</h2>
                <p className="text-sm text-[var(--sf-muted)]">
                  Markers are stored coordinates. Records without valid coordinates remain in the list.
                </p>
              </div>
              <Link to="/routes" className="text-sm text-[var(--sf-accent-strong)] hover:underline">
                City explorer
              </Link>
            </div>
            <MapView
              hotspots={filteredHotspots}
              center={[cityInfo.lat, cityInfo.lng]}
              selectedId={selectedId}
              onSelect={(spot) => setSelectedId(spot._id)}
            />
          </section>

          <Analytics hotspots={filteredHotspots} />

          {user?.role === 'admin' && (
            <CreateHotspotForm
              onCreated={() => setRefreshToken((value) => value + 1)}
              selectedCity={selectedCity}
            />
          )}

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <section className="lg:col-span-2">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-semibold">Recent recorded hotspots</h2>
                <Link to="/explore" className="text-sm text-[var(--sf-accent-strong)] hover:underline">
                  Open explorer
                </Link>
              </div>
              {filteredHotspots.length === 0 ? (
                <EmptyState
                  title={`No matching records in ${cityInfo.name}`}
                  description="Clear filters or create a recorded hotspot if you have admin access."
                  action={
                    <button type="button" onClick={resetFilters} className="text-sm text-[var(--sf-accent-strong)]">
                      Clear filters
                    </button>
                  }
                />
              ) : (
                <HotspotList
                  hotspots={filteredHotspots.slice(0, 8)}
                  selectedId={selectedId}
                  onSelect={(spot) => setSelectedId(spot._id)}
                  user={user}
                  onStatusChange={handleStatusChange}
                  onDelete={handleDelete}
                />
              )}
            </section>

            <div className="space-y-6">
              <section className="rounded-xl border border-[var(--sf-border)] bg-[var(--sf-surface)] p-5">
                <h2 className="mb-3 text-lg font-semibold">Operational notes</h2>
                {alerts.length === 0 ? (
                  <p className="text-sm text-[var(--sf-muted)]">No stored notes.</p>
                ) : (
                  <div className="space-y-3">
                    {alerts.slice(0, 6).map((alert) => (
                      <div key={alert._id} className="rounded-lg border border-[var(--sf-border)] p-3">
                        <p className="text-sm">{alert.message}</p>
                        <p className="mt-1 text-xs text-[var(--sf-muted)]">{alert.location}</p>
                      </div>
                    ))}
                  </div>
                )}
              </section>
              <section className="rounded-xl border border-[var(--sf-border)] bg-[var(--sf-surface)] p-5">
                <h2 className="mb-3 text-lg font-semibold">Recent record changes</h2>
                {activities.length === 0 ? (
                  <p className="text-sm text-[var(--sf-muted)]">No activity yet for this city.</p>
                ) : (
                  <ul className="space-y-3 text-sm">
                    {activities.slice(0, 8).map((item) => (
                      <li key={item._id}>
                        <p>
                          {item.userName} {item.detail || item.action}
                        </p>
                        <p className="text-xs text-[var(--sf-muted)]">
                          {item.hotspotTitle} • {formatDateTime(item.createdAt)}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
