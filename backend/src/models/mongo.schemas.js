'use strict';

const { mongoose } = require('../config/mongodb');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
  },
  { timestamps: true }
);

const destinationSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    scope: { type: String, enum: ['india', 'international'], required: true },
    stateOrRegion: { type: String, default: '' },
    country: { type: String, default: 'India' },
    categories: [{ type: String }],
    imageUrl: { type: String, default: '' },
    description: { type: String, default: '' },
    bestTime: { type: String, default: '' },
    budget: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const tripSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, default: 'My YatraSetu Journey' },
    destination: {
      slug: String,
      name: String,
      scope: String,
      country: String,
    },
    budget: { type: Number, required: true },
    travellers: { type: Number, default: 1 },
    durationDays: { type: Number, default: 3 },
    categories: [{ type: String }],
    accommodation: { type: Object, default: {} },
    foodPreference: { type: String, default: '' },
    transportModes: [{ type: String }],
    itinerary: { type: Array, default: [] },
    shareToken: { type: String, index: true },
  },
  { timestamps: true }
);

const savedDestinationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    destinationSlug: { type: String, required: true },
  },
  { timestamps: true }
);
savedDestinationSchema.index({ userId: 1, destinationSlug: 1 }, { unique: true });

module.exports = {
  UserModel: mongoose.models.User || mongoose.model('User', userSchema),
  DestinationModel: mongoose.models.Destination || mongoose.model('Destination', destinationSchema),
  TripModel: mongoose.models.Trip || mongoose.model('Trip', tripSchema),
  SavedDestinationModel: mongoose.models.SavedDestination || mongoose.model('SavedDestination', savedDestinationSchema),
};
