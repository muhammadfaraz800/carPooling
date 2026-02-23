'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Suspense } from 'react';

function VerifyOTPContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get('email') || '';

  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Cooldown timer
  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown((c) => c - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  const handleChange = useCallback((index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);

    // Auto-focus next
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  }, [otp]);

  const handleKeyDown = useCallback((index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  }, [otp]);

  const handlePaste = useCallback((e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    const newOtp = [...otp];
    pasted.split('').forEach((char, i) => {
      newOtp[i] = char;
    });
    setOtp(newOtp);
    inputRefs.current[Math.min(pasted.length, 5)]?.focus();
  }, [otp]);

  const handleVerify = async () => {
    const token = otp.join('');
    if (token.length !== 6) {
      setError('Please enter the complete 6-digit code');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, token }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Verification failed');
        return;
      }

      setSuccess('Email verified! Redirecting to login...');
      setTimeout(() => router.push('/login'), 2000);
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0) return;

    try {
      const res = await fetch('/api/auth/verify', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (res.ok) {
        setResendCooldown(60);
        setSuccess('New code sent!');
        setOtp(['', '', '', '', '', '']);
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(data.error || 'Failed to resend code');
      }
    } catch {
      setError('Failed to resend code');
    }
  };

  return (
    <div className="card" style={{ padding: '32px 24px' }}>
      <h2 style={{ fontSize: '22px', fontWeight: 700, marginBottom: '4px', textAlign: 'center' }}>
        Verify your email
      </h2>
      <p style={{ color: 'var(--muted-foreground)', fontSize: '14px', marginBottom: '24px', textAlign: 'center' }}>
        Enter the 6-digit code sent to
        <br />
        <span style={{ color: 'var(--primary)', fontWeight: 700 }}>
          {email.split('@')[0]?.toUpperCase()}
        </span>
        <span style={{ color: 'var(--muted-foreground)' }}>
          @{email.split('@')[1] || 'isbstudent.comsats.edu.pk'}
        </span>
      </p>

      {error && (
        <div className="alert alert-error" style={{ marginBottom: '16px' }}>
          <span>⚠️</span> {error}
        </div>
      )}

      {success && (
        <div className="alert alert-success" style={{ marginBottom: '16px' }}>
          <span>✅</span> {success}
        </div>
      )}

      {/* OTP Inputs */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '8px',
          marginBottom: '24px',
        }}
        onPaste={handlePaste}
      >
        {otp.map((digit, i) => (
          <input
            key={i}
            ref={(el) => { inputRefs.current[i] = el; }}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={digit}
            onChange={(e) => handleChange(i, e.target.value)}
            onKeyDown={(e) => handleKeyDown(i, e)}
            className="otp-input"
            aria-label={`Digit ${i + 1}`}
          />
        ))}
      </div>

      <button
        onClick={handleVerify}
        className="btn btn-primary"
        disabled={loading || otp.join('').length !== 6}
        style={{ width: '100%', marginBottom: '16px' }}
      >
        {loading ? <span className="spinner" /> : null}
        {loading ? 'Verifying...' : 'Verify Email'}
      </button>

      <div style={{ textAlign: 'center' }}>
        <button
          onClick={handleResend}
          disabled={resendCooldown > 0}
          style={{
            background: 'none',
            border: 'none',
            color: resendCooldown > 0 ? 'var(--muted)' : 'var(--primary)',
            cursor: resendCooldown > 0 ? 'default' : 'pointer',
            fontSize: '14px',
            fontWeight: 600,
          }}
        >
          {resendCooldown > 0 ? `Resend code in ${resendCooldown}s` : 'Resend code'}
        </button>
      </div>

      <p style={{
        textAlign: 'center',
        marginTop: '20px',
        fontSize: '14px',
        color: 'var(--muted-foreground)',
      }}>
        Wrong email?{' '}
        <Link
          href="/register"
          style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'none' }}
        >
          Go back
        </Link>
      </p>
    </div>
  );
}

export default function VerifyPage() {
  return (
    <Suspense fallback={<div className="card" style={{ padding: '32px', textAlign: 'center' }}>Loading...</div>}>
      <VerifyOTPContent />
    </Suspense>
  );
}
