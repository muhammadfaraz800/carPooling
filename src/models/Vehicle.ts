import mongoose, { Schema } from 'mongoose';

const VehicleSchema = new Schema(
  {
    owner: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Vehicle owner is required'],
    },
    make: {
      type: String,
      required: [true, 'Vehicle make is required'],
      trim: true,
    },
    model: {
      type: String,
      required: [true, 'Vehicle model is required'],
      trim: true,
    },
    year: {
      type: Number,
      required: [true, 'Vehicle year is required'],
      min: [1990, 'Year must be 1990 or later'],
      max: [new Date().getFullYear() + 1, 'Year cannot be in the future'],
    },
    color: {
      type: String,
      required: [true, 'Vehicle color is required'],
      trim: true,
    },
    licensePlate: {
      type: String,
      required: [true, 'License plate is required'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    fuelType: {
      type: String,
      enum: ['petrol', 'diesel', 'cng', 'electric'],
      required: [true, 'Fuel type is required'],
    },
    type: {
      type: String,
      enum: ['car', 'bike'],
      required: [true, 'Vehicle type (car/bike) is required'],
    },
    avgKmPerLiter: {
      type: Number,
      required: [true, 'Average km per liter is required'],
      min: [1, 'Must be at least 1 km/L'],
      max: [100, 'Must be at most 100 km/L'],
    },
    seats: {
      type: Number,
      required: [true, 'Number of seats is required'],
      min: [1, 'Must have at least 1 seat'],
      max: [8, 'Cannot exceed 8 seats'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
VehicleSchema.index({ owner: 1 });
VehicleSchema.index({ licensePlate: 1 }, { unique: true });

const Vehicle =
  mongoose.models?.Vehicle || mongoose.model('Vehicle', VehicleSchema);

export default Vehicle;
