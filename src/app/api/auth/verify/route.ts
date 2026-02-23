import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import { sendEmail, generateOTP, getVerificationEmailHTML } from '@/lib/email';
import type { ApiResponse } from '@/types';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, token } = body;

    if (!email || !token) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Email and verification code are required' },
        { status: 400 }
      );
    }

    await connectDB();

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
      verificationToken: token,
    });

    if (!user) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Invalid verification code' },
        { status: 400 }
      );
    }

    // Check if token expired
    if (user.verificationExpiry && user.verificationExpiry < new Date()) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Verification code has expired. Please request a new one.' },
        { status: 400 }
      );
    }

    // Mark as verified
    user.isVerified = true;
    user.verificationToken = undefined;
    user.verificationExpiry = undefined;
    await user.save();

    return NextResponse.json<ApiResponse>(
      {
        success: true,
        message: 'Email verified successfully! You can now log in.',
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Verification error:', error);
    return NextResponse.json<ApiResponse>(
      { success: false, error: 'Something went wrong. Please try again.' },
      { status: 500 }
    );
  }
}

// Resend OTP
export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { email } = body;

    if (!email) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Email is required' },
        { status: 400 }
      );
    }

    await connectDB();

    const user = await User.findOne({ email: email.toLowerCase().trim() });

    if (!user) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'No account found with this email' },
        { status: 404 }
      );
    }

    if (user.isVerified) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Email is already verified' },
        { status: 400 }
      );
    }

    // Generate new OTP
    const otp = generateOTP();
    user.verificationToken = otp;
    user.verificationExpiry = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();

    // Send email
    await sendEmail({
      to: user.email,
      subject: 'UniRide — New Verification Code',
      html: getVerificationEmailHTML(otp, user.name),
    });

    return NextResponse.json<ApiResponse>(
      { success: true, message: 'New verification code sent!' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Resend OTP error:', error);
    return NextResponse.json<ApiResponse>(
      { success: false, error: 'Something went wrong. Please try again.' },
      { status: 500 }
    );
  }
}
