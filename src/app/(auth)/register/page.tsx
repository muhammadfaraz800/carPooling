'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: '',
    regNumber: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: 'passenger' as 'passenger' | 'driver',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const updateField = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const formatRegNumber = (newVal: string, currentVal: string) => {
    let cleanVal = newVal.toUpperCase();
    if (currentVal.endsWith('-') && cleanVal === currentVal.slice(0, -1)) {
      cleanVal = cleanVal.slice(0, -1);
    }
    cleanVal = cleanVal.replace(/[^A-Z0-9]/g, '');
    
    let formatted = cleanVal;
    if (cleanVal.length > 4) {
      formatted = cleanVal.slice(0, 4) + '-' + cleanVal.slice(4);
    }
    if (cleanVal.length > 7) {
      formatted = cleanVal.slice(0, 4) + '-' + cleanVal.slice(4, 7) + '-' + cleanVal.slice(7, 10);
    }
    return formatted;
  };

  const getPasswordStrength = (): { level: number; label: string; color: string } => {
    const p = form.password;
    if (!p) return { level: 0, label: '', color: '' };
    let score = 0;
    if (p.length >= 8) score++;
    if (/[A-Z]/.test(p)) score++;
    if (/[0-9]/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;

    if (score <= 1) return { level: 25, label: 'Weak', color: 'var(--destructive)' };
    if (score === 2) return { level: 50, label: 'Fair', color: '#f59e0b' };
    if (score === 3) return { level: 75, label: 'Good', color: '#22c55e' };
    return { level: 100, label: 'Strong', color: '#22c55e' };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (form.password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    setLoading(true);

    try {
      const fullEmail = `${form.regNumber.toLowerCase().trim()}@isbstudent.comsats.edu.pk`;

      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          email: fullEmail,
          phone: form.phone,
          password: form.password,
          role: form.role,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Registration failed');
        return;
      }

      // Redirect to verify page with email
      router.push(`/verify?email=${encodeURIComponent(fullEmail)}`);
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const strength = getPasswordStrength();

  return (
    <div className="card" style={{ padding: '32px 24px' }}>
      <h2 style={{ fontSize: '22px', fontWeight: 700, marginBottom: '4px' }}>
        Create your account
      </h2>
      <p style={{ color: 'var(--muted-foreground)', fontSize: '14px', marginBottom: '24px' }}>
        Join the UniRide community
      </p>

      {error && (
        <div className="alert alert-error" style={{ marginBottom: '16px' }}>
          <span>⚠️</span> {error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div>
          <label htmlFor="reg-name" style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px', color: 'var(--muted-foreground)' }}>
            Full Name
          </label>
          <input
            id="reg-name"
            type="text"
            placeholder="Muhammad Ahmad"
            value={form.name}
            onChange={(e) => updateField('name', e.target.value)}
            required
            autoComplete="name"
          />
        </div>

        <div>
          <label htmlFor="reg-number" style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px', color: 'var(--muted-foreground)' }}>
            Registration Number
          </label>
          <div style={{ position: 'relative' }}>
            <input
              id="reg-number"
              type="text"
              placeholder="FA23-BSC-001"
              value={form.regNumber}
              onChange={(e) => updateField('regNumber', formatRegNumber(e.target.value, form.regNumber))}
              required
              maxLength={12}
              style={{ paddingRight: '210px' }}
            />
            <span style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)', color: '#737373', fontSize: '14px', pointerEvents: 'none', userSelect: 'none' }}>
              @isbstudent.comsats.edu.pk
            </span>
          </div>
        </div>

        <div>
          <label htmlFor="reg-phone" style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px', color: 'var(--muted-foreground)' }}>
            Phone Number
          </label>
          <input
            id="reg-phone"
            type="tel"
            placeholder="03001234567"
            value={form.phone}
            onChange={(e) => updateField('phone', e.target.value)}
            required
            autoComplete="tel"
          />
        </div>

        <div>
          <label htmlFor="reg-password" style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px', color: 'var(--muted-foreground)' }}>
            Password
          </label>
          <input
            id="reg-password"
            type="password"
            placeholder="Min. 8 characters"
            value={form.password}
            onChange={(e) => updateField('password', e.target.value)}
            required
            autoComplete="new-password"
          />
          {form.password && (
            <div style={{ marginTop: '8px' }}>
              <div style={{
                height: '4px',
                borderRadius: '2px',
                background: 'var(--border)',
                overflow: 'hidden',
              }}>
                <div style={{
                  height: '100%',
                  width: `${strength.level}%`,
                  background: strength.color,
                  borderRadius: '2px',
                  transition: 'all 0.3s ease',
                }} />
              </div>
              <p style={{ fontSize: '12px', color: strength.color, marginTop: '4px' }}>
                {strength.label}
              </p>
            </div>
          )}
        </div>

        <div>
          <label htmlFor="reg-confirm" style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px', color: 'var(--muted-foreground)' }}>
            Confirm Password
          </label>
          <input
            id="reg-confirm"
            type="password"
            placeholder="Re-enter password"
            value={form.confirmPassword}
            onChange={(e) => updateField('confirmPassword', e.target.value)}
            required
            autoComplete="new-password"
          />
        </div>

        {/* Role Toggle */}
        <div>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '8px', color: 'var(--muted-foreground)' }}>
            I want to
          </label>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              onClick={() => updateField('role', 'passenger')}
              style={{
                flex: 1,
                padding: '12px',
                borderRadius: 'var(--radius)',
                border: `2px solid ${form.role === 'passenger' ? 'var(--primary)' : 'var(--border)'}`,
                background: form.role === 'passenger' ? 'var(--primary-glow)' : 'transparent',
                color: form.role === 'passenger' ? 'var(--primary)' : 'var(--muted-foreground)',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '14px',
                transition: 'all 0.2s ease',
              }}
            >
              🧑‍🎓 Find Rides
            </button>
            <button
              type="button"
              onClick={() => updateField('role', 'driver')}
              style={{
                flex: 1,
                padding: '12px',
                borderRadius: 'var(--radius)',
                border: `2px solid ${form.role === 'driver' ? 'var(--primary)' : 'var(--border)'}`,
                background: form.role === 'driver' ? 'var(--primary-glow)' : 'transparent',
                color: form.role === 'driver' ? 'var(--primary)' : 'var(--muted-foreground)',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '14px',
                transition: 'all 0.2s ease',
              }}
            >
              🚗 Offer Rides
            </button>
          </div>
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={loading}
          style={{ marginTop: '8px', width: '100%' }}
        >
          {loading ? <span className="spinner" /> : null}
          {loading ? 'Creating account...' : 'Create Account'}
        </button>
      </form>

      <p style={{
        textAlign: 'center',
        marginTop: '20px',
        fontSize: '14px',
        color: 'var(--muted-foreground)',
      }}>
        Already have an account?{' '}
        <Link
          href="/login"
          style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'none' }}
        >
          Log In
        </Link>
      </p>
    </div>
  );
}
