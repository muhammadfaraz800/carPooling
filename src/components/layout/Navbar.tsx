'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';

export default function Navbar() {
  const pathname = usePathname();

  return (
    <nav
      className="glass"
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        padding: '12px 24px',
        display: 'none',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
    >
      {/* Show on desktop only */}
      <style>{`@media (min-width: 768px) { nav { display: flex !important; } }`}</style>

      <Link href="/rides" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span style={{ fontSize: '24px' }}>🚗</span>
        <span className="gradient-text" style={{ fontSize: '20px', fontWeight: 800, letterSpacing: '-0.5px' }}>UniRide</span>
      </Link>

      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        {[
          { href: '/rides', label: 'Rides' },
          { href: '/profile', label: 'Profile' },
        ].map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            style={{
              padding: '8px 16px',
              borderRadius: 'var(--radius)',
              fontSize: '14px',
              fontWeight: 500,
              textDecoration: 'none',
              color: pathname === href ? 'var(--primary)' : 'var(--muted-foreground)',
              background: pathname === href ? 'var(--primary-glow)' : 'transparent',
              transition: 'all 0.2s ease',
            }}
          >
            {label}
          </Link>
        ))}

        <button
          onClick={() => signOut({ callbackUrl: '/' })}
          className="btn btn-ghost"
          style={{ padding: '8px 16px', fontSize: '14px', marginLeft: '8px' }}
        >
          Log Out
        </button>
      </div>
    </nav>
  );
}
