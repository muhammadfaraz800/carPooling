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

    // Block if driver already has an active/scheduled ride
    const existingRide = await Ride.findOne({
      driver: userId,
      status: { $in: ['scheduled', 'active'] },
    });
    if (existingRide) {
      return NextResponse.json(
        { error: 'You already have an active ride. Cancel or complete it before offering a new one.' },
        { status: 400 }
      );
    }

    const body = await req.json();
    const { source, destination, departureTime, availableSeats, vehicleId } = body;

    if (!vehicleId) {
      return NextResponse.json(
        { error: 'Please select which vehicle you are riding.' },
        { status: 400 }
      );
    }

    // Find the specific vehicle (must belong to this user)
    const vehicle = await Vehicle.findOne({ _id: vehicleId, owner: userId });
    if (!vehicle) {
      return NextResponse.json(
        { error: 'Vehicle not found. Register a vehicle on your Profile first.' },
        { status: 400 }
      );
    }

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

    // Enforce seat limit: available = total - 1 (driver occupies one seat)
    const maxAvailable = vehicle.seats - 1;
    if (maxAvailable <= 0) {
      return NextResponse.json(
        { error: 'This vehicle has no passenger seats available.' },
        { status: 400 }
      );
    }
    const seats = Math.min(Math.max(1, Number(availableSeats) || 1), maxAvailable);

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

    // Cost calculation
    const fuelPricePerLiter = 275;
    const maintenanceCostPerKm = 3;
    const fuelCostPerKm = fuelPricePerLiter / (vehicle.avgKmPerLiter || 14);
    const costPerKm = Math.round((fuelCostPerKm + maintenanceCostPerKm) * 100) / 100;

    const ride = await Ride.create({
      driver: user._id,
      vehicle: vehicle._id,
      source: {
        type: 'Point',
        coordinates: [source.lng, source.lat],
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

// GET /api/rides — List active rides with filters
export async function GET(req: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const { searchParams } = new URL(req.url);
    const mine = searchParams.get('mine') === 'true';

    // "My Rides" mode — return current user's own rides
    if (mine) {
      const userId = (session.user as { id?: string }).id;
      const myRides = await Ride.find({ driver: userId })
        .populate('vehicle', 'make model type color seats licensePlate')
        .sort({ createdAt: -1 })
        .limit(50)
        .lean();
      return NextResponse.json({ rides: myRides });
    }

    const lat = searchParams.get('lat');
    const lng = searchParams.get('lng');
    const destLat = searchParams.get('destLat');
    const destLng = searchParams.get('destLng');
    const radiusKm = Number(searchParams.get('radius') || 10);
    const date = searchParams.get('date'); // YYYY-MM-DD
    const showAll = searchParams.get('all') === 'true';

    // Base query: only future rides with available seats > 0
    const query: any = {
      status: { $in: ['scheduled', 'active'] },
      departureTime: { $gte: new Date() },
      availableSeats: { $gt: 0 },
    };

    // Date filter: rides departing on a specific day
    if (date) {
      const dayStart = new Date(date);
      const dayEnd = new Date(date);
      dayEnd.setDate(dayEnd.getDate() + 1);
      query.departureTime = { $gte: dayStart, $lt: dayEnd };
    }

    // Origin proximity filter
    if (lat && lng && !showAll) {
      query['source'] = {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)],
          },
          $maxDistance: radiusKm * 1000,
        },
      };
    }

    let rides = await Ride.find(query)
      .populate('driver', 'name gender rating profileImage')
      .populate('vehicle', 'make model type color seats licensePlate fuelType')
      .sort({ departureTime: 1 })
      .limit(50)
      .lean();

    // Post-query: destination proximity filter (can't do two $near in one query)
    if (destLat && destLng) {
      const dLat = parseFloat(destLat);
      const dLng = parseFloat(destLng);
      const maxDistKm = radiusKm;

      rides = rides.filter((ride: any) => {
        const [rLng, rLat] = ride.destination.coordinates;
        // Haversine
        const R = 6371;
        const dLatR = ((rLat - dLat) * Math.PI) / 180;
        const dLonR = ((rLng - dLng) * Math.PI) / 180;
        const a =
          Math.sin(dLatR / 2) * Math.sin(dLatR / 2) +
          Math.cos((dLat * Math.PI) / 180) *
            Math.cos((rLat * Math.PI) / 180) *
            Math.sin(dLonR / 2) *
            Math.sin(dLonR / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c <= maxDistKm;
      });
    }

    return NextResponse.json({ rides });
  } catch (error: any) {
    console.error('Ride fetch error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
