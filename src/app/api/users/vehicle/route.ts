import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import Vehicle from '@/models/Vehicle';
import type { ApiResponse } from '@/types';

// POST create or update vehicle (also sets role to driver)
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
    const { make, model, year, color, licensePlate, fuelType, type, seats } = body;

    // Validate required fields
    if (!make || !model || !year || !color || !licensePlate || !fuelType || !type || !seats) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'All vehicle fields are required' },
        { status: 400 }
      );
    }

    // Hardcode baseline mileage and strictly enforce 1 seat for bikes
    const computedAvgKmPerLiter = type === 'bike' ? 45 : 14;
    const finalSeats = type === 'bike' ? 1 : seats;

    await connectDB();

    const userId = (session.user as { id?: string }).id;

    // Check for existing vehicle
    let vehicle = await Vehicle.findOne({ owner: userId });
    const isUpdate = !!vehicle;

    if (vehicle) {
      // Update existing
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
    } else {
      // Create new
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

    // Set user role to driver
    await User.findByIdAndUpdate(userId, { role: 'driver' });

    return NextResponse.json<ApiResponse>({
      success: true,
      message: isUpdate ? 'Vehicle updated successfully' : 'Vehicle registered successfully',
      data: { vehicle },
    });
  } catch (error) {
    console.error('Vehicle save error:', error);
    
    // Handle duplicate license plate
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

// GET current user's vehicle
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
    const vehicle = await Vehicle.findOne({ owner: userId });

    return NextResponse.json<ApiResponse>({
      success: true,
      data: { vehicle },
    });
  } catch (error) {
    console.error('Get vehicle error:', error);
    return NextResponse.json<ApiResponse>(
      { success: false, error: 'Something went wrong' },
      { status: 500 }
    );
  }
}
