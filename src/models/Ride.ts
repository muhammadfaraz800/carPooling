import mongoose, { Schema } from 'mongoose';

const LocationSubSchema = new Schema(
  {
    address: { type: String, required: true },
    coordinates: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: true,
      },
    },
  },
  { _id: false }
);

const PassengerSubSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    pickupLocation: { type: LocationSubSchema, required: true },
    dropoffLocation: { type: LocationSubSchema, required: true },
    distanceKm: { type: Number, required: true, min: 0 },
    cost: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ['requested', 'accepted', 'rejected', 'completed', 'cancelled'],
      default: 'requested',
    },
    requestedAt: { type: Date, default: Date.now },
    respondedAt: Date,
  },
  { _id: true }
);

const RideSchema = new Schema(
  {
    driver: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Driver is required'],
    },
    vehicle: {
      type: Schema.Types.ObjectId,
      ref: 'Vehicle',
      required: [true, 'Vehicle is required'],
    },
    source: {
      type: LocationSubSchema,
      required: [true, 'Source location is required'],
    },
    destination: {
      type: LocationSubSchema,
      required: [true, 'Destination location is required'],
    },
    route: {
      distanceKm: { type: Number, required: true, min: 0 },
      estimatedDuration: { type: Number, required: true, min: 0 },
    },
    departureTime: {
      type: Date,
      required: [true, 'Departure time is required'],
    },
    availableSeats: {
      type: Number,
      required: [true, 'Available seats is required'],
      min: [0, 'Cannot have negative seats'],
    },
    passengers: [PassengerSubSchema],
    status: {
      type: String,
      enum: ['scheduled', 'active', 'completed', 'cancelled'],
      default: 'scheduled',
    },
    costPerKm: { type: Number, required: true, min: 0 },
    fuelPricePerLiter: { type: Number, required: true, min: 0 },
    maintenanceCostPerKm: { type: Number, required: true, min: 0 },
    sosTriggered: { type: Boolean, default: false },
    locationHistory: [
      {
        userId: { type: Schema.Types.ObjectId, ref: 'User' },
        coordinates: { type: [Number] },
        timestamp: { type: Date, default: Date.now },
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Geospatial indexes for route matching
RideSchema.index({ 'source.coordinates': '2dsphere' });
RideSchema.index({ 'destination.coordinates': '2dsphere' });
RideSchema.index({ status: 1, departureTime: 1 });
RideSchema.index({ driver: 1, status: 1 });
RideSchema.index({ 'passengers.user': 1 });

const Ride =
  mongoose.models?.Ride || mongoose.model('Ride', RideSchema);

export default Ride;
