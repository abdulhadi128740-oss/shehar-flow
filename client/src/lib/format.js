export const TYPE_LABELS = {
  motorcycle_conflict: 'Motorcycle conflict',
  encroachment: 'Encroachment',
  delivery_impact: 'Delivery impact',
};

export const formatType = (type) => TYPE_LABELS[type] || type || 'Unknown';

export const formatDateTime = (value) => {
  if (!value) return 'Unknown';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Unknown';
  return date.toLocaleString();
};

export const cityName = (cities, id) =>
  cities.find((city) => city.id === id)?.name || id;
