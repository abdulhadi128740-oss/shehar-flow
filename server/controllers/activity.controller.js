const Activity = require('../models/Activity');
const { clampPagination } = require('../utils/pagination');

const getActivities = async (req, res) => {
  try {
    const { limit } = clampPagination({
      page: 1,
      limit: req.query.limit,
      defaultLimit: 20,
      maxLimit: 50,
    });

    const filter = {};
    if (req.query.city) {
      filter.city = String(req.query.city).trim().toLowerCase();
    }

    const activities = await Activity.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit);

    res.json(activities);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getActivities };
