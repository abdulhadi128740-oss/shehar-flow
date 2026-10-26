const isFiniteNumber = (value) => typeof value === 'number' && Number.isFinite(value);

const parseCoordinatePair = (coordinates) => {
  if (!coordinates || typeof coordinates !== 'object') {
    return null;
  }

  const lat = Number(coordinates.lat);
  const lng = Number(coordinates.lng);

  if (!isFiniteNumber(lat) || !isFiniteNumber(lng)) {
    return null;
  }

  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    return null;
  }

  return { lat, lng };
};

const hasValidCoordinates = (record) => Boolean(parseCoordinatePair(record?.coordinates));

module.exports = {
  parseCoordinatePair,
  hasValidCoordinates,
};
