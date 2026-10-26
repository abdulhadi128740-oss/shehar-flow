const express = require('express');
const router = express.Router();
const {
  getHotspots,
  getHotspotById,
  getHotspotSummary,
  getHotspotAnalytics,
  createHotspot,
  updateHotspot,
  deleteHotspot,
} = require('../controllers/hotspot.controller');
const { protect, authorize } = require('../middleware/auth.middleware');

router.get('/', protect, getHotspots);
router.get('/summary', protect, getHotspotSummary);
router.get('/analytics', protect, getHotspotAnalytics);
router.get('/:id', protect, getHotspotById);
router.post('/', protect, authorize('admin'), createHotspot);
router.put('/:id', protect, authorize('admin', 'operator'), updateHotspot);
router.delete('/:id', protect, authorize('admin'), deleteHotspot);

module.exports = router;
