import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import Ride from '@/models/Ride';
import Vehicle from '@/models/Vehicle';
import User from '@/models/User';

// POST /api/rides — Create a new ride (Driver only)
export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const userId = (session.user as { id?: string }).id;
    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Check if user has a registered vehicle
    const vehicle = await Vehicle.findOne({ owner: user._id });
    if (!vehicle) {
      return NextResponse.json(
        { error: 'You must register a vehicle before offering rides. Go to Profile → Register Vehicle.' },
        { status: 400 }
      );
    }

    const body = await req.json();
    const { source, destination, departureTime, availableSeats } = body;

    if (!source?.lat || !source?.lng || !destination?.lat || !destination?.lng) {
      return NextResponse.json(
        { error: 'Both origin and destination coordinates are required.' },
        { status: 400 }
      );
    }

    if (new Date(departureTime) <= new Date()) {
      return NextResponse.json(
        { error: 'Departure time must be in the future.' },
        { status: 400 }
      );
    }

    // Enforce seat limit based on vehicle type
    const maxSeats = vehicle.type === 'bike' ? 1 : vehicle.seats;
    const seats = Math.min(Math.max(1, Number(availableSeats) || 1), maxSeats);

    // Calculate rough distance using Haversine formula (km)
    const R = 6371;
    const dLat = ((destination.lat - source.lat) * Math.PI) / 180;
    const dLon = ((destination.lng - source.lng) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((source.lat * Math.PI) / 180) *
        Math.cos((destination.lat * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distanceKm = Math.round(R * c * 100) / 100;

    // Rough duration estimate (avg 40 km/h in Pakistani urban traffic)
    const estimatedDuration = Math.round((distanceKm / 40) * 60);

    // Cost calculation: base fuel price per km divided among riders
    // Using a baseline fuel price of PKR 275/L (configurable later by admin)
    const fuelPricePerLiter = 275;
    const maintenanceCostPerKm = 3;
    const fuelCostPerKm = fuelPricePerLiter / (vehicle.avgKmPerLiter || 14);
    const costPerKm = Math.round((fuelCostPerKm + maintenanceCostPerKm) * 100) / 100;

    const ride = await Ride.create({
      driver: user._id,
      vehicle: vehicle._id,
      source: {
        type: 'Point',
        coordinates: [source.lng, source.lat], // GeoJSON is [lng, lat]
        address: source.address || '',
      },
      destination: {
        type: 'Point',
        coordinates: [destination.lng, destination.lat],
        address: destination.address || '',
      },
      route: {
        distanceKm,
        estimatedDuration,
      },
      departureTime: new Date(departureTime),
      availableSeats: seats,
      costPerKm,
      fuelPricePerLiter,
      maintenanceCostPerKm,
      status: 'scheduled',
    });

    return NextResponse.json({
      success: true,
      ride: {
        id: ride._id,
        distance: `${distanceKm} km`,
        duration: `~${estimatedDuration} min`,
        costPerKm: `PKR ${costPerKm}/km`,
        seats,
        status: ride.status,
      },
    });
  } catch (error: any) {
    console.error('Ride creation error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

// GET /api/rides — List active rides (with optional geospatial search)
export async function GET(req: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const { searchParams } = new URL(req.url);
    const lat = searchParams.get('lat');
    const lng = searchParams.get('lng');
    const radiusKm = Number(searchParams.get('radius') || 10);

    let query: any = {
      status: { $in: ['scheduled', 'active'] },
      departureTime: { $gte: new Date() },
    };

    // If lat/lng provided, use geospatial $near query
    if (lat && lng) {
      query['source'] = {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)],
          },
          $maxDistance: radiusKm * 1000, // Convert km to meters
        },
      };
    }

    const rides = await Ride.find(query)
      .populate('driver', 'name gender rating profileImage')
      .populate('vehicle', 'make model type color seats licensePlate')
      .sort({ departureTime: 1 })
      .limit(50)
      .lean();

    return NextResponse.json({ rides });
  } catch (error: any) {
    console.error('Ride fetch error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
