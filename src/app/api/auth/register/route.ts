import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import { isAllowedEmailDomain, getEmailDomainError, isValidRegistrationNumber } from '@/lib/email-domains';
import { sendEmail, generateOTP } from '@/lib/email';
import type { ApiResponse } from '@/types';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, password, name, phone, role, gender } = body;

    // Validate required fields
    if (!email || !password || !name || !phone || !gender) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'All fields are required (email, password, name, phone)' },
        { status: 400 }
      );
    }

    // Validate phone number
    if (!/^03\d{9}$/.test(phone.trim())) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Phone number must be exactly 11 digits starting with 03 (e.g., 03321234578)' },
        { status: 400 }
      );
    }

    // Validate gender Enum
    const allowedGenders = ['male', 'female', 'prefer_not_to_say'];
    if (!allowedGenders.includes(gender)) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Please select a valid gender' },
        { status: 400 }
      );
    }

    // Validate email domain
    const normalizedEmail = email.toLowerCase().trim();
    if (!isAllowedEmailDomain(normalizedEmail)) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: getEmailDomainError() },
        { status: 400 }
      );
    }

    // Validate registration number format
    if (!isValidRegistrationNumber(normalizedEmail)) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Registration number must be in format like SP24-BCT-025' },
        { status: 400 }
      );
    }

    // Validate password strength
    if (password.length < 8) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Password must be at least 8 characters' },
        { status: 400 }
      );
    }

    await connectDB();

    // Check if email already exists
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      if (!existingUser.isVerified) {
        // User exists but not verified. Update info, regenerate OTP, and resend.
        const otp = generateOTP();
        const otpExpiry = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
        const hashedPassword = await bcrypt.hash(password, 12);
        
        existingUser.verificationToken = otp;
        existingUser.verificationExpiry = otpExpiry;
        existingUser.name = name.trim();
        existingUser.phone = phone.trim();
        existingUser.password = hashedPassword;
        existingUser.role = role === 'driver' ? 'driver' : 'passenger';
        await existingUser.save();

        await sendEmail({
          to: normalizedEmail,
          subject: 'UniRide — Verify Your Email',
          html: `Your OTP is ${otp}`,
          otp,
          name: name.trim(),
        });

        return NextResponse.json<ApiResponse>(
          {
            success: true,
            message: 'Verification code resent. Please check your email.',
            data: { userId: existingUser._id, email: existingUser.email },
          },
          { status: 200 }
        );
      }

      return NextResponse.json<ApiResponse>(
        { success: false, error: 'An account with this email already exists' },
        { status: 409 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Generate OTP
    const otp = generateOTP();
    const otpExpiry = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

    // Create user
    const user = await User.create({
      email: normalizedEmail,
      password: hashedPassword,
      name: name.trim(),
      phone: phone.trim(),
      gender,
      role: role === 'driver' ? 'driver' : 'passenger',
      isVerified: false,
      verificationToken: otp,
      verificationExpiry: otpExpiry,
    });

    // Send verification email
    const emailSent = await sendEmail({
      to: normalizedEmail,
      subject: 'UniRide — Verify Your Email',
      html: `Your OTP is ${otp}`,
      otp,
      name: name.trim(),
    });

    if (!emailSent) {
      // Still create user, but warn about email
      console.warn(`Failed to send verification email to ${normalizedEmail}`);
    }

    return NextResponse.json<ApiResponse>(
      {
        success: true,
        message: 'Registration successful! Check your email for the verification code.',
        data: { userId: user._id, email: user.email },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json<ApiResponse>(
      { success: false, error: 'Something went wrong. Please try again.' },
      { status: 500 }
    );
  }
}
