import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import Vehicle from '@/models/Vehicle';
import type { ApiResponse } from '@/types';

// GET current user profile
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
    const user = await User.findById(userId).select('-password -verificationToken -verificationExpiry');
    
    if (!user) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    // Include vehicle if driver
    let vehicle = null;
    if (user.role === 'driver') {
      vehicle = await Vehicle.findOne({ owner: user._id });
    }

    return NextResponse.json<ApiResponse>({
      success: true,
      data: { user, vehicle },
    });
  } catch (error) {
    console.error('Get profile error:', error);
    return NextResponse.json<ApiResponse>(
      { success: false, error: 'Something went wrong' },
      { status: 500 }
    );
  }
}

// PUT update user profile
export async function PUT(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Not authenticated' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { name, phone, gender } = body;

    await connectDB();

    const userId = (session.user as { id?: string }).id;
    const user = await User.findById(userId);
    
    if (!user) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    if (name) user.name = name.trim();
    if (phone) {
      if (!/^03\d{9}$/.test(phone.trim())) {
        return NextResponse.json<ApiResponse>({ success: false, error: 'Phone number must be exactly 11 digits starting with 03' }, { status: 400 });
      }
      user.phone = phone.trim();
    }
    if (gender) {
      const allowedGenders = ['male', 'female', 'prefer_not_to_say'];
      if (!allowedGenders.includes(gender)) {
         return NextResponse.json<ApiResponse>({ success: false, error: 'Invalid gender selection' }, { status: 400 });
      }
      user.gender = gender;
    }
    await user.save();

    return NextResponse.json<ApiResponse>({
      success: true,
      message: 'Profile updated successfully',
      data: { user },
    });
  } catch (error) {
    console.error('Update profile error:', error);
    return NextResponse.json<ApiResponse>(
      { success: false, error: 'Something went wrong' },
      { status: 500 }
    );
  }
}
