import Link from 'next/link';

export default function HomePage() {
  return (
    <div
      style={{
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Background gradient orbs */}
      <div
        style={{
          position: 'absolute',
          top: '-20%',
          left: '-10%',
          width: '500px',
          height: '500px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(34,197,94,0.08) 0%, transparent 70%)',
          filter: 'blur(60px)',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: '-20%',
          right: '-10%',
          width: '400px',
          height: '400px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(14,165,233,0.06) 0%, transparent 70%)',
          filter: 'blur(60px)',
          pointerEvents: 'none',
        }}
      />

      <div className="fade-in" style={{ textAlign: 'center', maxWidth: '480px', zIndex: 1 }}>
        {/* Logo */}
        <div style={{ fontSize: '64px', marginBottom: '8px' }}>🚗</div>
        <h1
          style={{
            fontSize: '48px',
            fontWeight: 800,
            letterSpacing: '-2px',
            marginBottom: '8px',
          }}
        >
          <span className="gradient-text">UniRide</span>
        </h1>
        <p
          style={{
            fontSize: '18px',
            color: 'var(--muted-foreground)',
            marginBottom: '48px',
            lineHeight: 1.6,
          }}
        >
          Fair-cost carpooling for university students.
          <br />
          Share rides. Split fuel. Travel safe.
        </p>

        {/* CTA Buttons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <Link
            href="/register"
            className="btn btn-primary glow"
            style={{
              fontSize: '17px',
              padding: '16px 32px',
            }}
          >
            Get Started — It&apos;s Free
          </Link>
          <Link
            href="/login"
            className="btn btn-ghost"
            style={{
              fontSize: '15px',
              padding: '14px 32px',
            }}
          >
            Already have an account? Log In
          </Link>
        </div>

        {/* Trust badges */}
        <div
          style={{
            marginTop: '64px',
            display: 'flex',
            justifyContent: 'center',
            gap: '32px',
            color: 'var(--muted)',
            fontSize: '13px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span>🎓</span> University Only
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span>💰</span> Fair Costs
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span>📍</span> Live Tracking
          </div>
        </div>
      </div>
    </div>
  );
}
