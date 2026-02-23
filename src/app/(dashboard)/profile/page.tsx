'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';

interface VehicleForm {
  make: string;
  model: string;
  year: string;
  color: string;
  licensePlate: string;
  fuelType: string;
  avgKmPerLiter: string;
  seats: string;
}

export default function ProfilePage() {
  const { data: session } = useSession();
  const [editing, setEditing] = useState(false);
  const [profileForm, setProfileForm] = useState({ name: '', phone: '' });
  const [vehicleForm, setVehicleForm] = useState<VehicleForm>({
    make: '', model: '', year: '', color: '',
    licensePlate: '', fuelType: 'petrol', avgKmPerLiter: '', seats: '',
  });
  const [vehicle, setVehicle] = useState<VehicleForm | null>(null);
  const [showVehicle, setShowVehicle] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await fetch('/api/users');
      const data = await res.json();
      if (data.success) {
        setProfileForm({ name: data.data.user.name, phone: data.data.user.phone });
        if (data.data.vehicle) {
          setVehicle(data.data.vehicle);
          setVehicleForm({
            make: data.data.vehicle.make || '',
            model: data.data.vehicle.model || '',
            year: data.data.vehicle.year?.toString() || '',
            color: data.data.vehicle.color || '',
            licensePlate: data.data.vehicle.licensePlate || '',
            fuelType: data.data.vehicle.fuelType || 'petrol',
            avgKmPerLiter: data.data.vehicle.avgKmPerLiter?.toString() || '',
            seats: data.data.vehicle.seats?.toString() || '',
          });
        }
      }
    } catch {
      console.error('Failed to fetch profile');
    }
  };

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/users', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profileForm),
      });
      const data = await res.json();
      if (data.success) {
        setMessage({ type: 'success', text: 'Profile updated!' });
        setEditing(false);
      } else {
        setMessage({ type: 'error', text: data.error });
      }
    } catch {
      setMessage({ type: 'error', text: 'Failed to update profile' });
    } finally {
      setLoading(false);
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    }
  };

  const handleVehicleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/users/vehicle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...vehicleForm,
          year: parseInt(vehicleForm.year),
          avgKmPerLiter: parseFloat(vehicleForm.avgKmPerLiter),
          seats: parseInt(vehicleForm.seats),
        }),
      });
      const data = await res.json();
      if (data.success) {
        setMessage({ type: 'success', text: 'Vehicle saved! You are now a driver.' });
        setVehicle(data.data.vehicle);
        setShowVehicle(false);
      } else {
        setMessage({ type: 'error', text: data.error });
      }
    } catch {
      setMessage({ type: 'error', text: 'Failed to save vehicle' });
    } finally {
      setLoading(false);
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    }
  };

  const userRole = (session?.user as { role?: string })?.role || 'passenger';

  return (
    <div className="page-container fade-in">
      <h1 style={{ fontSize: '28px', fontWeight: 800, marginBottom: '24px', letterSpacing: '-1px' }}>
        Profile
      </h1>

      {message.text && (
        <div className={`alert alert-${message.type}`} style={{ marginBottom: '16px' }}>
          <span>{message.type === 'success' ? '✅' : '⚠️'}</span> {message.text}
        </div>
      )}

      {/* Profile Card */}
      <div className="card" style={{ marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px' }}>
          <div
            style={{
              width: '56px', height: '56px', borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '24px', fontWeight: 700, color: '#000',
            }}
          >
            {profileForm.name?.charAt(0)?.toUpperCase() || '?'}
          </div>
          <div>
            <h2 style={{ fontSize: '18px', fontWeight: 700 }}>{profileForm.name}</h2>
            <p style={{ color: 'var(--muted-foreground)', fontSize: '14px' }}>
              {session?.user?.email}
            </p>
            <span
              style={{
                display: 'inline-block',
                marginTop: '4px',
                padding: '2px 10px',
                borderRadius: '20px',
                fontSize: '12px',
                fontWeight: 600,
                background: userRole === 'driver' ? 'var(--primary-glow)' : 'rgba(14,165,233,0.1)',
                color: userRole === 'driver' ? 'var(--primary)' : 'var(--secondary)',
                border: `1px solid ${userRole === 'driver' ? 'rgba(34,197,94,0.3)' : 'rgba(14,165,233,0.3)'}`,
              }}
            >
              {userRole === 'driver' ? '🚗 Driver' : '🧑‍🎓 Passenger'}
            </span>
          </div>
        </div>

        {editing ? (
          <form onSubmit={handleProfileUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div>
              <label htmlFor="profile-name" style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px', color: 'var(--muted-foreground)' }}>Name</label>
              <input id="profile-name" value={profileForm.name} onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))} />
            </div>
            <div>
              <label htmlFor="profile-phone" style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px', color: 'var(--muted-foreground)' }}>Phone</label>
              <input id="profile-phone" type="tel" maxLength={11} value={profileForm.phone} onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value.replace(/\D/g, '').slice(0, 11) }))} />
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button type="submit" className="btn btn-primary" disabled={loading} style={{ flex: 1 }}>
                {loading ? 'Saving...' : 'Save'}
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => setEditing(false)} style={{ flex: 1 }}>Cancel</button>
            </div>
          </form>
        ) : (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ color: 'var(--muted-foreground)', fontSize: '14px' }}>Phone</span>
                <span style={{ fontSize: '14px', fontWeight: 500 }}>{profileForm.phone}</span>
              </div>
            </div>
            <button className="btn btn-ghost" onClick={() => setEditing(true)} style={{ width: '100%' }}>Edit Profile</button>
          </>
        )}
      </div>

      {/* Vehicle Section */}
      {vehicle ? (
        <div className="card" style={{ marginBottom: '16px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            🚗 Your Vehicle
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {[
              ['Make & Model', `${(vehicle as { make?: string }).make} ${(vehicle as { model?: string }).model}`],
              ['Year', (vehicle as { year?: string }).year],
              ['Color', (vehicle as { color?: string }).color],
              ['Plate', (vehicle as { licensePlate?: string }).licensePlate],
              ['Fuel', (vehicle as { fuelType?: string }).fuelType],
              ['Avg. km/L', (vehicle as { avgKmPerLiter?: string }).avgKmPerLiter],
              ['Seats', (vehicle as { seats?: string }).seats],
            ].map(([label, value]) => (
              <div key={label as string} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ color: 'var(--muted-foreground)', fontSize: '14px' }}>{label}</span>
                <span style={{ fontSize: '14px', fontWeight: 500, textTransform: 'capitalize' }}>{String(value)}</span>
              </div>
            ))}
          </div>
          <button className="btn btn-ghost" onClick={() => setShowVehicle(true)} style={{ width: '100%', marginTop: '12px' }}>Edit Vehicle</button>
        </div>
      ) : (
        <div className="card" style={{ marginBottom: '16px', textAlign: 'center', padding: '32px 24px' }}>
          <p style={{ fontSize: '32px', marginBottom: '8px' }}>🚗</p>
          <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '4px' }}>Become a Driver</h3>
          <p style={{ color: 'var(--muted-foreground)', fontSize: '14px', marginBottom: '16px' }}>Add your vehicle to offer rides and earn</p>
          <button className="btn btn-primary" onClick={() => setShowVehicle(true)}>Add Vehicle</button>
        </div>
      )}

      {/* Vehicle Form Modal */}
      {showVehicle && (
        <div
          style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)',
            display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
            zIndex: 100, padding: '16px',
          }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowVehicle(false); }}
        >
          <div className="card slide-up" style={{ maxWidth: '480px', width: '100%', maxHeight: '85vh', overflowY: 'auto', borderRadius: '20px 20px 16px 16px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '20px' }}>
              {vehicle ? 'Edit Vehicle' : 'Register Vehicle'}
            </h3>
            <form onSubmit={handleVehicleSave} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label htmlFor="v-make" style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px', color: 'var(--muted-foreground)' }}>Make</label>
                  <input id="v-make" placeholder="Toyota" value={vehicleForm.make} onChange={(e) => setVehicleForm((v) => ({ ...v, make: e.target.value }))} required />
                </div>
                <div>
                  <label htmlFor="v-model" style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px', color: 'var(--muted-foreground)' }}>Model</label>
                  <input id="v-model" placeholder="Corolla" value={vehicleForm.model} onChange={(e) => setVehicleForm((v) => ({ ...v, model: e.target.value }))} required />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label htmlFor="v-year" style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px', color: 'var(--muted-foreground)' }}>Year</label>
                  <input id="v-year" type="number" placeholder="2020" value={vehicleForm.year} onChange={(e) => setVehicleForm((v) => ({ ...v, year: e.target.value }))} required />
                </div>
                <div>
                  <label htmlFor="v-color" style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px', color: 'var(--muted-foreground)' }}>Color</label>
                  <input id="v-color" placeholder="White" value={vehicleForm.color} onChange={(e) => setVehicleForm((v) => ({ ...v, color: e.target.value }))} required />
                </div>
              </div>
              <div>
                <label htmlFor="v-plate" style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px', color: 'var(--muted-foreground)' }}>License Plate</label>
                <input id="v-plate" placeholder="ISB-1234" value={vehicleForm.licensePlate} onChange={(e) => setVehicleForm((v) => ({ ...v, licensePlate: e.target.value }))} required />
              </div>
              <div>
                <label htmlFor="v-fuel" style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px', color: 'var(--muted-foreground)' }}>Fuel Type</label>
                <select id="v-fuel" value={vehicleForm.fuelType} onChange={(e) => setVehicleForm((v) => ({ ...v, fuelType: e.target.value }))} required>
                  <option value="petrol">Petrol</option>
                  <option value="diesel">Diesel</option>
                  <option value="cng">CNG</option>
                  <option value="electric">Electric</option>
                </select>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label htmlFor="v-kmpl" style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px', color: 'var(--muted-foreground)' }}>Avg. km/L</label>
                  <input id="v-kmpl" type="number" step="0.1" placeholder="12" value={vehicleForm.avgKmPerLiter} onChange={(e) => setVehicleForm((v) => ({ ...v, avgKmPerLiter: e.target.value }))} required />
                </div>
                <div>
                  <label htmlFor="v-seats" style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px', color: 'var(--muted-foreground)' }}>Available Seats</label>
                  <input id="v-seats" type="number" placeholder="3" value={vehicleForm.seats} onChange={(e) => setVehicleForm((v) => ({ ...v, seats: e.target.value }))} required />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                <button type="submit" className="btn btn-primary" disabled={loading} style={{ flex: 1 }}>
                  {loading ? 'Saving...' : 'Save Vehicle'}
                </button>
                <button type="button" className="btn btn-ghost" onClick={() => setShowVehicle(false)} style={{ flex: 1 }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
