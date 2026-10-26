/**
 * Non-destructive seed. Creates demo users and labeled sample hotspot
 * records if they do not already exist. Does not delete existing data.
 *
 * Usage (from /server):
 *   node scripts/seed.js
 */
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Hotspot = require('../models/Hotspot');
const Alert = require('../models/Alert');

const DEMO_USERS = [
  {
    name: 'Demo Admin',
    email: 'admin@sheharflow.com',
    password: 'ChangeMeAdmin123!',
    role: 'admin',
    city: 'karachi',
  },
  {
    name: 'Demo Operator',
    email: 'operator@sheharflow.com',
    password: 'ChangeMeOperator123!',
    role: 'operator',
    city: 'lahore',
  },
  {
    name: 'Demo Viewer',
    email: 'viewer@sheharflow.com',
    password: 'ChangeMeViewer123!',
    role: 'viewer',
    city: 'islamabad',
  },
];

const SAMPLE_HOTSPOTS = [
  {
    title: '[Sample] Teen Talwar weaving zone',
    location: 'Teen Talwar, Clifton',
    city: 'karachi',
    type: 'motorcycle_conflict',
    severity: 'high',
    status: 'open',
    coordinates: { lat: 24.8342, lng: 67.0335 },
    description:
      'Sample recorded hotspot for portfolio demonstration. Mixed motorcycle and car weaving at peak hours. Not a verified live incident feed.',
  },
  {
    title: '[Sample] Saddar encroachment cluster',
    location: 'Saddar, Zaibunnisa Street',
    city: 'karachi',
    type: 'encroachment',
    severity: 'critical',
    status: 'investigating',
    coordinates: { lat: 24.8615, lng: 67.0261 },
    description:
      'Sample record of informal parking and shop spillover reducing lane width.',
  },
  {
    title: '[Sample] Boat Basin delivery cluster',
    location: 'Boat Basin, Khayaban-e-Roomi',
    city: 'karachi',
    type: 'delivery_impact',
    severity: 'medium',
    status: 'open',
    coordinates: { lat: 24.8266, lng: 67.0347 },
    description: 'Sample record of delivery-bike staging near restaurant rows.',
  },
  {
    title: '[Sample] Liberty Market parking overflow',
    location: 'Liberty Market',
    city: 'lahore',
    type: 'encroachment',
    severity: 'high',
    status: 'open',
    coordinates: { lat: 31.5105, lng: 74.3426 },
    description: 'Sample record of roadside parking reducing circulating space.',
  },
  {
    title: '[Sample] Kalma Chowk mixed traffic',
    location: 'Kalma Chowk',
    city: 'lahore',
    type: 'motorcycle_conflict',
    severity: 'critical',
    status: 'investigating',
    coordinates: { lat: 31.5036, lng: 74.331 },
    description: 'Sample record of high-volume motorcycle filtering at the interchange approach.',
  },
  {
    title: '[Sample] MM Alam delivery pickups',
    location: 'MM Alam Road',
    city: 'lahore',
    type: 'delivery_impact',
    severity: 'low',
    status: 'resolved',
    coordinates: { lat: 31.5208, lng: 74.351 },
    description: 'Sample resolved record kept for trend demonstration.',
  },
  {
    title: '[Sample] Blue Area curb occupancy',
    location: 'Jinnah Avenue, Blue Area',
    city: 'islamabad',
    type: 'encroachment',
    severity: 'medium',
    status: 'open',
    coordinates: { lat: 33.7294, lng: 73.0766 },
    description: 'Sample record of curb occupancy during office peak.',
  },
  {
    title: '[Sample] F-7 Markaz bike conflict',
    location: 'F-7 Markaz',
    city: 'islamabad',
    type: 'motorcycle_conflict',
    severity: 'high',
    status: 'open',
    coordinates: { lat: 33.7215, lng: 73.057 },
    description: 'Sample record of motorcycle conflict at market access roads.',
  },
  {
    title: '[Sample] Saddar Rawalpindi delivery stand',
    location: 'Saddar, The Mall',
    city: 'rawalpindi',
    type: 'delivery_impact',
    severity: 'medium',
    status: 'open',
    coordinates: { lat: 33.5973, lng: 73.0515 },
    description: 'Sample record of clustered two-wheeler stops near commercial frontage.',
  },
];

const SAMPLE_ALERTS = [
  {
    message: '[Sample] High-severity recorded hotspot opened in Karachi (Saddar).',
    type: 'encroachment',
    severity: 'critical',
    location: 'Saddar, Karachi',
  },
  {
    message: '[Sample] Operator marked Kalma Chowk as investigating.',
    type: 'motorcycle_conflict',
    severity: 'high',
    location: 'Kalma Chowk, Lahore',
  },
];

const seed = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is required');
  }

  await mongoose.connect(process.env.MONGO_URI);

  for (const account of DEMO_USERS) {
    const exists = await User.findOne({ email: account.email });
    if (!exists) {
      await User.create(account);
      console.log(`Created demo user ${account.email}`);
    } else {
      console.log(`Skipped existing user ${account.email}`);
    }
  }

  for (const record of SAMPLE_HOTSPOTS) {
    const exists = await Hotspot.findOne({ title: record.title, isDemo: true });
    if (!exists) {
      await Hotspot.create({ ...record, isDemo: true, isActive: true });
      console.log(`Created sample hotspot ${record.title}`);
    } else {
      console.log(`Skipped existing sample hotspot ${record.title}`);
    }
  }

  for (const alert of SAMPLE_ALERTS) {
    const exists = await Alert.findOne({ message: alert.message });
    if (!exists) {
      await Alert.create(alert);
      console.log('Created sample alert');
    }
  }

  await mongoose.disconnect();
  console.log('Seed complete. Sample records are labeled [Sample] and isDemo=true.');
};

seed().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
