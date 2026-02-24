import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import Vehicle from '@/models/Vehicle';
import type { ApiResponse } from '@/types';

// POST create a new vehicle (or update existing by vehicleId)
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Not authenticated' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { make, model, year, color, licensePlate, fuelType, type, seats, vehicleId } = body;

    // Validate required fields
    if (!make || !model || !year || !color || !licensePlate || !fuelType || !type || !seats) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'All vehicle fields are required' },
        { status: 400 }
      );
    }

    // Hardcode baseline mileage. Bike max seats=2, car unchanged.
    const computedAvgKmPerLiter = type === 'bike' ? 45 : 14;
    const maxSeats = type === 'bike' ? 2 : 8;
    const finalSeats = Math.min(Math.max(1, Number(seats)), maxSeats);

    await connectDB();

    const userId = (session.user as { id?: string }).id;

    let vehicle;
    let isUpdate = false;

    if (vehicleId) {
      // Update existing vehicle (must belong to this user)
      vehicle = await Vehicle.findOne({ _id: vehicleId, owner: userId });
      if (!vehicle) {
        return NextResponse.json<ApiResponse>(
          { success: false, error: 'Vehicle not found' },
          { status: 404 }
        );
      }
      vehicle.make = make;
      vehicle.model = model;
      vehicle.year = year;
      vehicle.color = color;
      vehicle.licensePlate = licensePlate.toUpperCase();
      vehicle.fuelType = fuelType;
      vehicle.type = type;
      vehicle.avgKmPerLiter = computedAvgKmPerLiter;
      vehicle.seats = finalSeats;
      await vehicle.save();
      isUpdate = true;
    } else {
      // Create new vehicle
      vehicle = await Vehicle.create({
        owner: userId,
        make,
        model,
        year,
        color,
        licensePlate: licensePlate.toUpperCase(),
        fuelType,
        type,
        avgKmPerLiter: computedAvgKmPerLiter,
        seats: finalSeats,
      });
    }

    // Set user role to driver (they have at least 1 vehicle now)
    await User.findByIdAndUpdate(userId, { role: 'driver' });

    return NextResponse.json<ApiResponse>({
      success: true,
      message: isUpdate ? 'Vehicle updated successfully' : 'Vehicle registered successfully',
      data: { vehicle },
    });
  } catch (error) {
    console.error('Vehicle save error:', error);
    
    if ((error as { code?: number }).code === 11000) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'A vehicle with this license plate already exists' },
        { status: 409 }
      );
    }

    return NextResponse.json<ApiResponse>(
      { success: false, error: 'Something went wrong' },
      { status: 500 }
    );
  }
}

// GET current user's vehicles (returns array)
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Not authenticated' },
        { status: 401 }
      );
    }

    await connectDB();
    const userId = (session.user as { id?: string }).id;
    const vehicles = await Vehicle.find({ owner: userId }).sort({ createdAt: -1 });

    return NextResponse.json<ApiResponse>({
      success: true,
      data: { vehicles },
    });
  } catch (error) {
    console.error('Get vehicles error:', error);
    return NextResponse.json<ApiResponse>(
      { success: false, error: 'Something went wrong' },
      { status: 500 }
    );
  }
}

// DELETE a specific vehicle
export async function DELETE(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Not authenticated' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const vehicleId = searchParams.get('id');

    if (!vehicleId) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Vehicle ID required' },
        { status: 400 }
      );
    }

    await connectDB();
    const userId = (session.user as { id?: string }).id;

    // Block deletion if vehicle has active/scheduled rides
    const Ride = (await import('@/models/Ride')).default;
    const activeRideCount = await Ride.countDocuments({
      vehicle: vehicleId,
      status: { $in: ['scheduled', 'active'] },
    });
    if (activeRideCount > 0) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Cannot remove a vehicle with active rides. Cancel the rides first.' },
        { status: 400 }
      );
    }

    const deleted = await Vehicle.findOneAndDelete({ _id: vehicleId, owner: userId });
    if (!deleted) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Vehicle not found' },
        { status: 404 }
      );
    }

    // Check if user still has vehicles — if not, revert to passenger
    const remainingCount = await Vehicle.countDocuments({ owner: userId });
    if (remainingCount === 0) {
      await User.findByIdAndUpdate(userId, { role: 'passenger' });
    }

    return NextResponse.json<ApiResponse>({
      success: true,
      message: 'Vehicle deleted',
    });
  } catch (error) {
    console.error('Delete vehicle error:', error);
    return NextResponse.json<ApiResponse>(
      { success: false, error: 'Something went wrong' },
      { status: 500 }
    );
  }
}
