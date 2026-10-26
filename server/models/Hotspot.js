const mongoose = require('mongoose');

const HOTSPOT_TYPES = ['motorcycle_conflict', 'encroachment', 'delivery_impact'];
const HOTSPOT_SEVERITIES = ['low', 'medium', 'high', 'critical'];
const HOTSPOT_STATUSES = ['open', 'investigating', 'resolved'];

const hotspotSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    location: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    coordinates: {
      lat: Number,
      lng: Number,
    },
    type: {
      type: String,
      enum: HOTSPOT_TYPES,
      required: true,
    },
    severity: {
      type: String,
      enum: HOTSPOT_SEVERITIES,
      default: 'medium',
    },
    description: {
      type: String,
      maxlength: 2000,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    status: {
      type: String,
      enum: HOTSPOT_STATUSES,
      default: 'open',
    },
    city: {
      type: String,
      default: 'karachi',
      index: true,
    },
    isDemo: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

hotspotSchema.index({ isActive: 1, city: 1, createdAt: -1 });
hotspotSchema.index({ type: 1, severity: 1, status: 1 });
hotspotSchema.index({ location: 1, city: 1 });

module.exports = mongoose.model('Hotspot', hotspotSchema);
module.exports.HOTSPOT_TYPES = HOTSPOT_TYPES;
module.exports.HOTSPOT_SEVERITIES = HOTSPOT_SEVERITIES;
module.exports.HOTSPOT_STATUSES = HOTSPOT_STATUSES;
