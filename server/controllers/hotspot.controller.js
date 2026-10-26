const Hotspot = require('../models/Hotspot');
const Activity = require('../models/Activity');
const { parseCoordinatePair } = require('../utils/coordinates');
const { clampPagination, isValidDate } = require('../utils/pagination');
const {
  HOTSPOT_TYPES,
  HOTSPOT_SEVERITIES,
  HOTSPOT_STATUSES,
} = Hotspot;

const logActivity = async ({ req, action, hotspot, detail }) => {
  try {
    await Activity.create({
      user: req.user?._id,
      userName: req.user?.name || 'System',
      action,
      hotspotTitle: hotspot?.title,
      hotspotId: hotspot?._id,
      detail,
      city: hotspot?.city || 'karachi',
    });
  } catch (e) {
    console.error('Activity log failed', e.message);
  }
};

const emitChange = (req) => {
  const io = req.app.get('io');
  if (io) io.emit('hotspot:changed');
};

const allowedEnums = {
  type: HOTSPOT_TYPES,
  severity: HOTSPOT_SEVERITIES,
  status: HOTSPOT_STATUSES,
};

const buildListFilter = (query) => {
  const filter = {};

  if (query.includeInactive !== 'true') {
    filter.isActive = true;
  }

  if (query.cities) {
    const cities = String(query.cities)
      .split(',')
      .map((city) => city.trim().toLowerCase())
      .filter(Boolean);
    if (cities.length) {
      filter.city = { $in: cities };
    }
  } else if (query.city) {
    filter.city = String(query.city).trim().toLowerCase();
  }

  if (query.type && query.type !== 'all') {
    if (!allowedEnums.type.includes(query.type)) {
      const error = new Error('Unsupported hotspot type');
      error.status = 400;
      throw error;
    }
    filter.type = query.type;
  }

  if (query.severity && query.severity !== 'all') {
    if (!allowedEnums.severity.includes(query.severity)) {
      const error = new Error('Unsupported severity');
      error.status = 400;
      throw error;
    }
    filter.severity = query.severity;
  }

  if (query.status && query.status !== 'all') {
    if (!allowedEnums.status.includes(query.status)) {
      const error = new Error('Unsupported status');
      error.status = 400;
      throw error;
    }
    filter.status = query.status;
  }

  if (query.q && String(query.q).trim()) {
    const q = String(query.q).trim();
    filter.$or = [
      { title: { $regex: q, $options: 'i' } },
      { location: { $regex: q, $options: 'i' } },
      { description: { $regex: q, $options: 'i' } },
    ];
  }

  if (query.from || query.to) {
    if (!isValidDate(query.from) || !isValidDate(query.to)) {
      const error = new Error('Invalid date range');
      error.status = 400;
      throw error;
    }
    filter.createdAt = {};
    if (query.from) filter.createdAt.$gte = new Date(query.from);
    if (query.to) {
      const end = new Date(query.to);
      end.setHours(23, 59, 59, 999);
      filter.createdAt.$lte = end;
    }
  }

  return filter;
};

const sanitizeWrite = (body, { requireCoordinates = false } = {}) => {
  const payload = {};

  if (body.title !== undefined) payload.title = String(body.title).trim();
  if (body.location !== undefined) payload.location = String(body.location).trim();
  if (body.description !== undefined) payload.description = String(body.description || '').trim();
  if (body.city !== undefined) payload.city = String(body.city).trim().toLowerCase();
  if (body.type !== undefined) payload.type = body.type;
  if (body.severity !== undefined) payload.severity = body.severity;
  if (body.status !== undefined) payload.status = body.status;

  if (payload.type && !allowedEnums.type.includes(payload.type)) {
    const error = new Error('Unsupported hotspot type');
    error.status = 400;
    throw error;
  }
  if (payload.severity && !allowedEnums.severity.includes(payload.severity)) {
    const error = new Error('Unsupported severity');
    error.status = 400;
    throw error;
  }
  if (payload.status && !allowedEnums.status.includes(payload.status)) {
    const error = new Error('Unsupported status');
    error.status = 400;
    throw error;
  }

  if (body.coordinates !== undefined) {
    const coords = parseCoordinatePair(body.coordinates);
    if (!coords) {
      const error = new Error('Latitude and longitude must be valid numbers within geographic range');
      error.status = 400;
      throw error;
    }
    payload.coordinates = coords;
  } else if (requireCoordinates) {
    const error = new Error('Coordinates are required');
    error.status = 400;
    throw error;
  }

  return payload;
};

const getHotspots = async (req, res) => {
  try {
    const filter = buildListFilter(req.query);
    const { page, limit } = clampPagination({
      page: req.query.page,
      limit: req.query.limit,
      defaultLimit: 50,
      maxLimit: 100,
    });
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      Hotspot.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Hotspot.countDocuments(filter),
    ]);

    res.json({
      items,
      total,
      page,
      limit,
      pages: Math.max(Math.ceil(total / limit), 1),
    });
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message });
  }
};

const getHotspotById = async (req, res) => {
  try {
    const hotspot = await Hotspot.findById(req.params.id);
    if (!hotspot) {
      return res.status(404).json({ message: 'Hotspot not found' });
    }
    res.json(hotspot);
  } catch (error) {
    res.status(400).json({ message: 'Invalid hotspot id' });
  }
};

const getHotspotSummary = async (req, res) => {
  try {
    const filter = buildListFilter(req.query);
    const [total, open, highSeverity, cities, sampleCount] = await Promise.all([
      Hotspot.countDocuments(filter),
      Hotspot.countDocuments({ ...filter, status: 'open' }),
      Hotspot.countDocuments({
        ...filter,
        severity: { $in: ['high', 'critical'] },
      }),
      Hotspot.distinct('city', filter),
      Hotspot.countDocuments({ ...filter, isDemo: true }),
    ]);

    res.json({
      total,
      open,
      highSeverity,
      citiesRepresented: cities.filter(Boolean).length,
      sampleRecords: sampleCount,
      dateField: 'createdAt',
      dateFieldLabel: 'Record created timestamp',
    });
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message });
  }
};

const getHotspotAnalytics = async (req, res) => {
  try {
    const filter = buildListFilter(req.query);

    const [bySeverity, byType, byCity, overTime, topLocations, total] =
      await Promise.all([
        Hotspot.aggregate([
          { $match: filter },
          { $group: { _id: '$severity', count: { $sum: 1 } } },
        ]),
        Hotspot.aggregate([
          { $match: filter },
          { $group: { _id: '$type', count: { $sum: 1 } } },
        ]),
        Hotspot.aggregate([
          { $match: filter },
          { $group: { _id: '$city', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
        ]),
        Hotspot.aggregate([
          { $match: filter },
          {
            $group: {
              _id: {
                $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
              },
              count: { $sum: 1 },
            },
          },
          { $sort: { _id: 1 } },
        ]),
        Hotspot.aggregate([
          { $match: filter },
          {
            $group: {
              _id: { location: '$location', city: '$city' },
              count: { $sum: 1 },
              latest: { $max: '$createdAt' },
            },
          },
          { $sort: { count: -1 } },
          { $limit: 10 },
        ]),
        Hotspot.countDocuments(filter),
      ]);

    res.json({
      total,
      dateField: 'createdAt',
      dateFieldNote:
        'Trends use the timestamp when each hotspot record was created, not an independent incident-occurred time.',
      rankingNote:
        'Locations are ranked by the number of matching recorded hotspot reports. Counts do not by themselves prove that a road is objectively dangerous.',
      bySeverity: bySeverity.map((row) => ({ name: row._id || 'unknown', value: row.count })),
      byType: byType.map((row) => ({ name: row._id || 'unknown', value: row.count })),
      byCity: byCity.map((row) => ({ name: row._id || 'unknown', value: row.count })),
      overTime: overTime.map((row) => ({ date: row._id, value: row.count })),
      topLocations: topLocations.map((row) => ({
        location: row._id?.location,
        city: row._id?.city,
        count: row.count,
        latestRecordedAt: row.latest,
      })),
    });
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message });
  }
};

const createHotspot = async (req, res) => {
  try {
    const payload = sanitizeWrite(req.body, { requireCoordinates: true });
    if (!payload.title || !payload.location || !payload.type) {
      return res.status(400).json({ message: 'Title, location, and type are required' });
    }

    const hotspot = await Hotspot.create(payload);

    await logActivity({
      req,
      action: 'created',
      hotspot,
      detail: `Created hotspot (${hotspot.severity})`,
    });

    emitChange(req);
    res.status(201).json(hotspot);
  } catch (error) {
    res.status(error.status || 400).json({ message: error.message });
  }
};

const updateHotspot = async (req, res) => {
  try {
    const payload = sanitizeWrite(req.body);
    const hotspot = await Hotspot.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    });

    if (!hotspot) {
      return res.status(404).json({ message: 'Hotspot not found' });
    }

    const action = payload.status ? 'status_changed' : 'updated';
    const detail = payload.status
      ? `Status → ${hotspot.status}`
      : 'Hotspot updated';

    await logActivity({
      req,
      action,
      hotspot,
      detail,
    });

    emitChange(req);
    res.json(hotspot);
  } catch (error) {
    res.status(error.status || 400).json({ message: error.message });
  }
};

const deleteHotspot = async (req, res) => {
  try {
    const hotspot = await Hotspot.findByIdAndUpdate(
      req.params.id,
      { isActive: false, status: 'resolved' },
      { new: true }
    );

    if (!hotspot) {
      return res.status(404).json({ message: 'Hotspot not found' });
    }

    await logActivity({
      req,
      action: 'deactivated',
      hotspot,
      detail: 'Hotspot deactivated',
    });

    emitChange(req);
    res.json({ message: 'Hotspot deactivated', hotspot });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

module.exports = {
  getHotspots,
  getHotspotById,
  getHotspotSummary,
  getHotspotAnalytics,
  createHotspot,
  updateHotspot,
  deleteHotspot,
};
