export default function RidesPage() {
  return (
    <div className="page-container fade-in">
      <h1 style={{ fontSize: '28px', fontWeight: 800, marginBottom: '8px', letterSpacing: '-1px' }}>
        Rides
      </h1>
      <p style={{ color: 'var(--muted-foreground)', fontSize: '14px', marginBottom: '24px' }}>
        Find or offer rides with fellow students
      </p>

      {/* Placeholder — will be built in Phase 2 */}
      <div
        className="card"
        style={{
          textAlign: 'center',
          padding: '48px 24px',
        }}
      >
        <p style={{ fontSize: '48px', marginBottom: '12px' }}>🚗</p>
        <h2 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '8px' }}>
          Coming Soon
        </h2>
        <p style={{ color: 'var(--muted-foreground)', fontSize: '14px', maxWidth: '280px', margin: '0 auto' }}>
          Ride posting, search, and route matching will be available in the next update.
        </p>
      </div>
    </div>
  );
}
