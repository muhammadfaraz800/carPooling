'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const [regNumber, setRegNumber] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const formatRegNumber = (val: string) => {
    // If they explicitly typed a hyphen at exactly the right position, keep it.
    if (val.endsWith('-') && (val.length === 5 || val.length === 9)) {
      return val.toUpperCase();
    }
    
    let cleaned = val.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
    let mask = '';
    for (let i = 0; i < cleaned.length; i++) {
      if (i === 4 || i === 7) mask += '-';
      mask += cleaned[i];
    }
    return mask;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await signIn('credentials', {
        email: `${regNumber.toLowerCase().trim()}@isbstudent.comsats.edu.pk`,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError(result.error);
      } else {
        router.push('/rides');
        router.refresh();
      }
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card" style={{ padding: '32px 24px' }}>
      <h2 style={{ fontSize: '22px', fontWeight: 700, marginBottom: '4px' }}>
        Welcome back
      </h2>
      <p style={{ color: 'var(--muted-foreground)', fontSize: '14px', marginBottom: '24px' }}>
        Log in to your UniRide account
      </p>

      {error && (
        <div className="alert alert-error" style={{ marginBottom: '16px' }}>
          <span>⚠️</span> {error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div>
          <label
            htmlFor="login-reg"
            style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px', color: 'var(--muted-foreground)' }}
          >
            Registration Number
          </label>
          <div style={{ position: 'relative' }}>
            <input
              id="login-reg"
              type="text"
              placeholder="FA23-BSC-001"
              value={regNumber}
              onChange={(e) => setRegNumber(formatRegNumber(e.target.value))}
              required
              maxLength={12}
              autoComplete="username"
              style={{ paddingRight: '210px' }}
            />
            <span style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)', color: '#737373', fontSize: '14px', pointerEvents: 'none', userSelect: 'none' }}>
              @isbstudent.comsats.edu.pk
            </span>
          </div>
        </div>

        <div>
          <label
            htmlFor="login-password"
            style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px', color: 'var(--muted-foreground)' }}
          >
            Password
          </label>
          <input
            id="login-password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={loading}
          style={{ marginTop: '8px', width: '100%' }}
        >
          {loading ? <span className="spinner" /> : null}
          {loading ? 'Logging in...' : 'Log In'}
        </button>
      </form>

      <p
        style={{
          textAlign: 'center',
          marginTop: '20px',
          fontSize: '14px',
          color: 'var(--muted-foreground)',
        }}
      >
        Don&apos;t have an account?{' '}
        <Link
          href="/register"
          style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'none' }}
        >
          Sign Up
        </Link>
      </p>
    </div>
  );
}
