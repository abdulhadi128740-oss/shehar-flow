import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { hasValidCoordinates } from '../../lib/coordinates';
import { formatType } from '../../lib/format';
import { useTheme } from '../../context/ThemeContext';

const createIcon = (color, selected) =>
  L.divIcon({
    className: '',
    html: `<div style="
      background-color: ${color};
      width: ${selected ? 22 : 16}px;
      height: ${selected ? 22 : 16}px;
      border-radius: 50%;
      border: 2px solid white;
      box-shadow: 0 0 4px rgba(0,0,0,0.45);
    "></div>`,
    iconSize: [selected ? 22 : 16, selected ? 22 : 16],
    iconAnchor: [selected ? 11 : 8, selected ? 11 : 8],
  });

const getColor = (severity) => {
  switch (severity) {
    case 'critical':
      return '#ef4444';
    case 'high':
      return '#f59e0b';
    case 'medium':
      return '#eab308';
    default:
      return '#3b82f6';
  }
};

const MapView = ({
  hotspots = [],
  center = [24.8607, 67.0011],
  selectedId,
  onSelect,
}) => {
  const { theme } = useTheme();
  const mappable = hotspots.filter(hasValidCoordinates);
  const skipped = hotspots.length - mappable.length;

  return (
    <div>
      <div
        className="h-[380px] w-full overflow-hidden rounded-xl border border-[var(--sf-border)] sm:h-[450px]"
        role="region"
        aria-label="Map of recorded hotspots with valid coordinates"
      >
        <MapContainer
          key={`${theme}-${center[0]}-${center[1]}`}
          center={center}
          zoom={12}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {mappable.map((spot) => (
            <Marker
              key={spot._id}
              position={[spot.coordinates.lat, spot.coordinates.lng]}
              icon={createIcon(getColor(spot.severity), selectedId === spot._id)}
              eventHandlers={{
                click: () => onSelect?.(spot),
              }}
            >
              <Popup>
                <div>
                  <strong>{spot.title}</strong>
                  <br />
                  <span>{spot.location}</span>
                  <br />
                  <span>
                    {formatType(spot.type)} • {spot.severity}
                    {spot.isDemo ? ' • Sample record' : ''}
                  </span>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--sf-muted)]">
        <ul className="flex flex-wrap gap-3" aria-label="Severity legend">
          {[
            ['critical', '#ef4444'],
            ['high', '#f59e0b'],
            ['medium', '#eab308'],
            ['low', '#3b82f6'],
          ].map(([label, color]) => (
            <li key={label} className="flex items-center gap-1.5 capitalize">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: color }}
                aria-hidden="true"
              />
              {label}
            </li>
          ))}
        </ul>
        <p>
          {mappable.length} mapped
          {skipped ? ` • ${skipped} without valid coordinates stay in the list` : ''}
        </p>
      </div>
    </div>
  );
};

export default MapView;
