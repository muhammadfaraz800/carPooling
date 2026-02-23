import { Types } from 'mongoose';

// ─── User ────────────────────────────────────────────
export interface IUser {
  _id: Types.ObjectId;
  email: string;
  password: string;
  name: string;
  phone: string;
  role: 'passenger' | 'driver' | 'admin';
  isVerified: boolean;
  verificationToken?: string;
  verificationExpiry?: Date;
  profileImage?: string;
  rating: {
    average: number;
    count: number;
  };
  universityDomain: string;
  createdAt: Date;
  updatedAt: Date;
}

// ─── Vehicle ─────────────────────────────────────────
export type FuelType = 'petrol' | 'diesel' | 'cng' | 'electric';

export interface IVehicle {
  _id: Types.ObjectId;
  owner: Types.ObjectId;
  make: string;
  vehicleModel: string;
  year: number;
  color: string;
  licensePlate: string;
  fuelType: FuelType;
  avgKmPerLiter: number;
  seats: number;
  createdAt: Date;
  updatedAt: Date;
}

// ─── Location ────────────────────────────────────────
export interface ILocation {
  address: string;
  coordinates: {
    type: 'Point';
    coordinates: [number, number]; // [lng, lat]
  };
}

// ─── Passenger Sub-document ──────────────────────────
export type PassengerStatus = 'requested' | 'accepted' | 'rejected' | 'completed' | 'cancelled';

export interface IRidePassenger {
  user: Types.ObjectId;
  pickupLocation: ILocation;
  dropoffLocation: ILocation;
  distanceKm: number;
  cost: number;
  status: PassengerStatus;
  requestedAt: Date;
  respondedAt?: Date;
}

// ─── Ride ────────────────────────────────────────────
export type RideStatus = 'scheduled' | 'active' | 'completed' | 'cancelled';

export interface IRide {
  _id: Types.ObjectId;
  driver: Types.ObjectId;
  vehicle: Types.ObjectId;
  source: ILocation;
  destination: ILocation;
  route: {
    distanceKm: number;
    estimatedDuration: number; // minutes
  };
  departureTime: Date;
  availableSeats: number;
  passengers: IRidePassenger[];
  status: RideStatus;
  costPerKm: number;
  fuelPricePerLiter: number;
  maintenanceCostPerKm: number;
  sosTriggered: boolean;
  locationHistory: Array<{
    userId: Types.ObjectId;
    coordinates: [number, number];
    timestamp: Date;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

// ─── Admin Config ────────────────────────────────────
export interface IAdminConfig {
  _id: Types.ObjectId;
  fuelPricePerLiter: number;
  maintenanceCostPerKm: number;
  updatedBy: Types.ObjectId;
  updatedAt: Date;
}

// ─── API Response Types ──────────────────────────────
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// ─── Session User ────────────────────────────────────
export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: 'passenger' | 'driver' | 'admin';
}
