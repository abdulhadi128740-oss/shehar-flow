import { useEffect, useState } from 'react';
import { createHotspot } from '../../api/dashboard';
import cities from '../../data/cities';
import { parseCoordinatePair } from '../../lib/coordinates';

const CreateHotspotForm = ({ onCreated, selectedCity = 'karachi' }) => {
  const [formData, setFormData] = useState({
    title: '',
    location: '',
    type: 'motorcycle_conflict',
    severity: 'medium',
    description: '',
    lat: '',
    lng: '',
    city: selectedCity,
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    setFormData((current) => ({ ...current, city: selectedCity }));
  }, [selectedCity]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    const coordinates = parseCoordinatePair({
      lat: Number(formData.lat),
      lng: Number(formData.lng),
    });

    if (!coordinates) {
      setMessage('Enter valid latitude (-90 to 90) and longitude (-180 to 180).');
      setLoading(false);
      return;
    }

    try {
      await createHotspot({
        title: formData.title,
        location: formData.location,
        type: formData.type,
        severity: formData.severity,
        description: formData.description,
        city: formData.city || selectedCity,
        status: 'open',
        coordinates,
      });
      setMessage('Recorded hotspot created.');
      setFormData({
        title: '',
        location: '',
        type: 'motorcycle_conflict',
        severity: 'medium',
        description: '',
        lat: '',
        lng: '',
        city: selectedCity,
      });
      onCreated();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Failed to create hotspot');
    } finally {
      setLoading(false);
    }
  };

  const fieldClass =
    'w-full rounded-lg border border-[var(--sf-border)] bg-[var(--sf-bg)] px-3 py-2 text-sm text-[var(--sf-text)]';

  return (
    <section className="rounded-xl border border-[var(--sf-border)] bg-[var(--sf-surface)] p-5">
      <h2 className="text-lg font-semibold">Create recorded hotspot</h2>
      <p className="mt-1 text-sm text-[var(--sf-muted)]">
        This stores a manually entered report. It does not ingest live traffic sensors.
      </p>

      {message && (
        <div
          className={`mt-4 rounded-lg p-3 text-sm ${
            message.includes('created')
              ? 'bg-teal-500/15 text-teal-700'
              : 'bg-red-500/15 text-red-600'
          }`}
          role="status"
        >
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="title" className="mb-1 block text-sm text-[var(--sf-muted)]">
              Title
            </label>
            <input
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              className={fieldClass}
            />
          </div>
          <div>
            <label htmlFor="city" className="mb-1 block text-sm text-[var(--sf-muted)]">
              City
            </label>
            <select
              id="city"
              name="city"
              value={formData.city}
              onChange={handleChange}
              className={fieldClass}
            >
              {cities.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label htmlFor="location" className="mb-1 block text-sm text-[var(--sf-muted)]">
            Location
          </label>
          <input
            id="location"
            name="location"
            value={formData.location}
            onChange={handleChange}
            required
            className={fieldClass}
          />
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="type" className="mb-1 block text-sm text-[var(--sf-muted)]">
              Category
            </label>
            <select id="type" name="type" value={formData.type} onChange={handleChange} className={fieldClass}>
              <option value="motorcycle_conflict">Motorcycle conflict</option>
              <option value="encroachment">Encroachment</option>
              <option value="delivery_impact">Delivery impact</option>
            </select>
          </div>
          <div>
            <label htmlFor="severity" className="mb-1 block text-sm text-[var(--sf-muted)]">
              Severity
            </label>
            <select
              id="severity"
              name="severity"
              value={formData.severity}
              onChange={handleChange}
              className={fieldClass}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="lat" className="mb-1 block text-sm text-[var(--sf-muted)]">
              Latitude
            </label>
            <input
              id="lat"
              type="number"
              step="any"
              name="lat"
              value={formData.lat}
              onChange={handleChange}
              required
              className={fieldClass}
            />
          </div>
          <div>
            <label htmlFor="lng" className="mb-1 block text-sm text-[var(--sf-muted)]">
              Longitude
            </label>
            <input
              id="lng"
              type="number"
              step="any"
              name="lng"
              value={formData.lng}
              onChange={handleChange}
              required
              className={fieldClass}
            />
          </div>
        </div>
        <div>
          <label htmlFor="description" className="mb-1 block text-sm text-[var(--sf-muted)]">
            Description
          </label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows="3"
            className={fieldClass}
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-[var(--sf-accent)] py-2.5 text-sm font-medium text-slate-950 disabled:opacity-50"
        >
          {loading ? 'Saving…' : 'Save recorded hotspot'}
        </button>
      </form>
    </section>
  );
};

export default CreateHotspotForm;
