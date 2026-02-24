import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import Ride from '@/models/Ride';

// PATCH /api/rides/[id] — Update ride status
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const { id } = await params;
    const userId = (session.user as { id?: string }).id;
    const body = await req.json();
    const { action } = body; // 'cancel'

    if (action !== 'cancel') {
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    const ride = await Ride.findOne({ _id: id, driver: userId });
    if (!ride) {
      return NextResponse.json({ error: 'Ride not found' }, { status: 404 });
    }

    if (ride.status === 'completed' || ride.status === 'cancelled') {
      return NextResponse.json({ error: 'Ride is already finished or cancelled' }, { status: 400 });
    }

    // SAFETY: Block cancellation for in-progress rides
    if (ride.status === 'active') {
      return NextResponse.json(
        { error: 'Cannot cancel a ride that is in progress. For emergencies, use the SOS button.' },
        { status: 403 }
      );
    }

    ride.status = 'cancelled';
    await ride.save();

    return NextResponse.json({ success: true, message: 'Ride cancelled' });
  } catch (error: any) {
    console.error('Ride update error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
