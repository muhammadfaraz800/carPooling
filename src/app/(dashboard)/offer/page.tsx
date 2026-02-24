"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { MapPin, Navigation, CalendarClock, Users, Car, CheckCircle2, AlertCircle, Loader2, ChevronDown, Bike, ShieldAlert, XCircle, Clock, Route } from "lucide-react";
import DynamicLocationPicker from "@/components/maps/DynamicLocationPicker";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";

interface GeoLocation {
  lat: number;
  lng: number;
  address: string;
}

interface VehicleData {
  _id: string;
  make: string;
  model: string;
  type: string;
  color: string;
  seats: number;
  licensePlate: string;
}

interface ActiveRide {
  _id: string;
  source: { address: string; coordinates: number[] };
  destination: { address: string; coordinates: number[] };
  departureTime: string;
  availableSeats: number;
  status: string;
  costPerKm: number;
  route: { distanceKm: number; estimatedDuration: number };
  vehicle?: { make: string; model: string; type: string; licensePlate: string; color: string };
}

export default function OfferRidePage() {
  const { data: session } = useSession();
  const router = useRouter();
  
  const [source, setSource] = useState<GeoLocation | null>(null);
  const [destination, setDestination] = useState<GeoLocation | null>(null);
  
  const defaultTime = new Date(Date.now() + 3600000).toISOString().slice(0, 16);
  const [departureTime, setDepartureTime] = useState(defaultTime);
  const [availableSeats, setAvailableSeats] = useState("1");
  
  const [vehicles, setVehicles] = useState<VehicleData[]>([]);
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleData | null>(null);
  const [loadingVehicles, setLoadingVehicles] = useState(true);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [activeRide, setActiveRide] = useState<ActiveRide | null>(null);
  const [loadingRide, setLoadingRide] = useState(true);

  // Fetch current active ride
  const fetchActiveRide = async () => {
    try {
      const res = await fetch("/api/rides?mine=true");
      const data = await res.json();
      if (data.rides) {
        const current = data.rides.find((r: ActiveRide) => r.status === 'scheduled' || r.status === 'active');
        setActiveRide(current || null);
      }
    } catch { }
    finally { setLoadingRide(false); }
  };

  // Fetch vehicles + active ride on mount
  useEffect(() => {
    async function fetchVehicles() {
      try {
        const res = await fetch("/api/users/vehicle");
        const data = await res.json();
        if (data.success && data.data?.vehicles?.length > 0) {
          setVehicles(data.data.vehicles);
          const first = data.data.vehicles[0];
          setSelectedVehicle(first);
          setAvailableSeats(String(Math.max(1, first.seats - 1)));
        }
      } catch { }
      finally { setLoadingVehicles(false); }
    }
    fetchVehicles();
    fetchActiveRide();
  }, []);

  const handleCancelRide = async (rideId: string) => {
    if (!confirm("Cancel this ride? This will remove it from the search results.")) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/rides/${rideId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "cancel" }),
      });
      const data = await res.json();
      if (data.success) {
        setActiveRide(null);
      } else {
        setError(data.error);
      }
    } catch {
      setError("Failed to cancel ride.");
    } finally {
      setLoading(false);
    }
  };

  const handleVehicleChange = (vehicleId: string) => {
    const v = vehicles.find(v => v._id === vehicleId);
    if (v) {
      setSelectedVehicle(v);
      setAvailableSeats(String(Math.max(1, v.seats - 1)));
    }
  };

  const handleCreateRide = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    
    if (!selectedVehicle) {
      setError("Please select a vehicle.");
      return;
    }

    if (!source || !destination) {
      setError("Please select both your exact Origin and Destination on the maps.");
      return;
    }
    
    if (new Date(departureTime) <= new Date()) {
      setError("Departure time must be strictly in the future.");
      return;
    }

    setLoading(true);
    
    try {
      const res = await fetch("/api/rides", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source,
          destination,
          departureTime,
          availableSeats: Number(availableSeats),
          vehicleId: selectedVehicle._id,
        }),
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || "Failed to broadcast ride");
      }
      
      setSuccess(true);
      fetchActiveRide();
      setTimeout(() => {
        setSuccess(false);
      }, 3000);
      
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const maxAvailableSeats = selectedVehicle ? Math.max(1, selectedVehicle.seats - 1) : 1;

  // Loading state
  if (loadingVehicles || loadingRide) {
    return (
      <div className="flex items-center justify-center p-20">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // Gate: No vehicles
  if (vehicles.length === 0) {
    return (
      <div className="animate-fade-in-up p-6 md:p-12 max-w-2xl mx-auto">
        <div className="bg-surface rounded-3xl p-10 lg:p-14 shadow-ambient border border-border/40 flex flex-col items-center text-center">
          <div className="w-20 h-20 bg-background rounded-full flex items-center justify-center mb-8 shadow-sm border border-border">
            <ShieldAlert className="w-10 h-10 text-muted-foreground" />
          </div>
          <h1 className="text-3xl font-black tracking-tight mb-3">Vehicle Required</h1>
          <p className="text-muted-foreground font-medium text-base max-w-md mb-10 text-balance">
            You need to register at least one vehicle before you can offer rides to other students.
          </p>
          <Link
            href="/profile"
            className="tap-snappy bg-primary text-primary-foreground px-10 py-4 rounded-2xl font-bold text-base hover:opacity-90 transition-all shadow-lg shadow-primary/20"
          >
            Go to Profile → Register Vehicle
          </Link>
        </div>
      </div>
    );
  }

  // CURRENT ACTIVE RIDE VIEW — driver already has a ride broadcasted
  if (activeRide) {
    const isInProgress = activeRide.status === 'active';
    return (
      <div className="animate-fade-in-up p-4 sm:p-6 md:p-8 max-w-3xl mx-auto w-full">
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight mb-2 sm:mb-3 flex items-center gap-3 sm:gap-4">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary text-primary-foreground rounded-xl sm:rounded-2xl flex items-center justify-center shadow-lg shrink-0">
              <Car className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            Current Ride
          </h1>
          <p className="text-muted-foreground text-sm sm:text-base font-medium">
            Your ride is live. Passengers can now find and request to join.
          </p>
        </div>

        <div className="bg-surface rounded-2xl sm:rounded-3xl p-5 sm:p-6 lg:p-8 shadow-ambient border border-primary/20">
          {/* Status Badge */}
          <div className="flex items-center justify-between mb-6">
            <span className={`inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-lg ${
              isInProgress ? 'bg-success/20 text-success-foreground' : 'bg-primary/10 text-primary'
            }`}>
              <span className={`w-2 h-2 rounded-full ${isInProgress ? 'bg-green-500 animate-pulse' : 'bg-primary'}`} />
              {activeRide.status}
            </span>
            {activeRide.vehicle && (
              <span className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                {activeRide.vehicle.type === 'bike' ? <Bike className="w-3.5 h-3.5" /> : <Car className="w-3.5 h-3.5" />}
                {activeRide.vehicle.color} {activeRide.vehicle.make} {activeRide.vehicle.model} · {activeRide.vehicle.licensePlate}
              </span>
            )}
          </div>

          {/* Route */}
          <div className="flex items-start gap-3 mb-6">
            <div className="flex flex-col items-center gap-1 pt-1 shrink-0">
              <div className="w-3.5 h-3.5 rounded-full bg-primary" />
              <div className="w-0.5 h-10 bg-border" />
              <div className="w-3.5 h-3.5 rounded-full bg-foreground" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-base font-bold text-foreground mb-1">{activeRide.source.address || "Origin"}</p>
              <div className="h-6" />
              <p className="text-base font-bold text-foreground">{activeRide.destination.address || "Destination"}</p>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6 sm:mb-8">
            <div className="bg-background rounded-xl p-3 border border-border/50 text-center">
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1">Departure</p>
              <p className="text-sm font-bold">{new Date(activeRide.departureTime).toLocaleString('en-PK', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true })}</p>
            </div>
            <div className="bg-background rounded-xl p-3 border border-border/50 text-center">
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1">Distance</p>
              <p className="text-sm font-bold">{activeRide.route.distanceKm} km</p>
            </div>
            <div className="bg-background rounded-xl p-3 border border-border/50 text-center">
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1">Seats</p>
              <p className="text-sm font-bold">{activeRide.availableSeats} available</p>
            </div>
            <div className="bg-background rounded-xl p-3 border border-border/50 text-center flex flex-col items-center justify-center">
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1">Cost</p>
              <p className="text-sm font-bold text-primary flex items-baseline gap-0.5">
                Rs. {(() => {
                  const calculated = Math.round(activeRide.costPerKm * activeRide.route.distanceKm);
                  const min = activeRide.vehicle?.type === 'bike' ? 30 : 100;
                  return Math.max(min, calculated);
                })()}
                {(() => {
                  const calculated = Math.round(activeRide.costPerKm * activeRide.route.distanceKm);
                  const min = activeRide.vehicle?.type === 'bike' ? 30 : 100;
                  if (calculated > min) {
                    return <span className="text-[10px] text-muted-foreground font-medium ml-0.5">@{activeRide.costPerKm}/km</span>;
                  }
                  return null;
                })()}
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3">
            {!isInProgress && (
              <button
                onClick={() => handleCancelRide(activeRide._id)}
                disabled={loading}
                className="tap-snappy flex-1 py-4 rounded-2xl bg-destructive text-destructive-foreground font-bold text-sm hover:opacity-90 flex items-center justify-center gap-2 transition-all shadow-md"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><XCircle className="w-4 h-4" /> Cancel Ride</>}
              </button>
            )}
            {isInProgress && (
              <div className="flex-1 py-4 rounded-2xl bg-background border border-border text-center">
                <p className="text-xs font-bold text-muted-foreground">Ride in progress — cannot cancel</p>
                <p className="text-[10px] text-muted-foreground mt-1">Use SOS for emergencies (coming soon)</p>
              </div>
            )}
            <Link
              href="/history"
              className="tap-snappy px-6 py-4 rounded-2xl bg-background border border-border text-foreground font-bold text-sm hover:border-primary flex items-center justify-center gap-2 transition-all"
            >
              <Clock className="w-4 h-4" /> History
            </Link>
          </div>
        </div>

        <AnimatePresence>
          {error && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mt-4">
              <div className="bg-destructive/10 text-destructive border border-destructive/20 p-4 rounded-2xl flex items-center gap-3 font-semibold text-sm">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <p>{error}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // BROADCAST FORM — no active ride
  return (
    <div className="animate-fade-in-up p-4 sm:p-6 md:p-8 max-w-5xl mx-auto w-full">
      <div className="mb-8 sm:mb-10">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight mb-2 sm:mb-3 flex items-center gap-3 sm:gap-4">
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary text-primary-foreground rounded-xl sm:rounded-2xl flex items-center justify-center shadow-lg shrink-0">
            <Car className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          Offer a Ride
        </h1>
        <p className="text-muted-foreground text-sm sm:text-base font-medium max-w-2xl">
          Broadcast your route, share the commute costs, and help fellow students get to campus.
        </p>
      </div>



      {success ? (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-success text-success-foreground p-12 rounded-[32px] shadow-2xl flex flex-col items-center justify-center text-center">
          <CheckCircle2 className="w-24 h-24 mb-6" />
          <h2 className="text-3xl font-black tracking-tight mb-2">Ride Active!</h2>
          <p className="text-success-foreground/80 font-medium text-lg max-w-sm">
            Your route has been broadcasted. Passengers can now find you.
          </p>
        </motion.div>
      ) : (
        <form onSubmit={handleCreateRide} className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-start">
          
          {/* Left Column: Route Plotting */}
          <div className="lg:col-span-8 flex flex-col gap-6 sm:gap-8">
            <div className="bg-surface rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-ambient border border-border/40 relative overflow-hidden">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold tracking-tight">Origin Point</h2>
                  <p className="text-muted-foreground text-sm font-medium">Where are you starting from?</p>
                </div>
              </div>
              <DynamicLocationPicker 
                onLocationSelect={setSource} 
                placeholder="Search pickup location (e.g. COMSATS, DHA Phase 2)..."
              />
            </div>

            <div className="bg-surface rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-ambient border border-border/40 relative overflow-hidden">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                  <Navigation className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold tracking-tight">Destination</h2>
                  <p className="text-muted-foreground text-sm font-medium">Where are you heading?</p>
                </div>
              </div>
              <DynamicLocationPicker 
                onLocationSelect={setDestination} 
                placeholder="Search dropoff location..." 
              />
            </div>
          </div>

          {/* Right Column: Vehicle + Ride Details */}
          <div className="lg:col-span-4 sticky top-10 flex flex-col gap-6 sm:gap-8">
            <div className="bg-surface rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-ambient border border-border/40">
              <h3 className="text-xl font-bold tracking-tight mb-5">Vehicle</h3>
              <div className="relative">
                <select
                  value={selectedVehicle?._id || ""}
                  onChange={(e) => handleVehicleChange(e.target.value)}
                  className="w-full bg-background border border-border rounded-xl px-4 py-3.5 text-sm font-semibold focus:ring-2 focus:ring-primary outline-none appearance-none pr-10"
                >
                  {vehicles.map((v) => (
                    <option key={v._id} value={v._id}>
                      {v.make} {v.model} ({v.type === 'bike' ? '🏍️' : '🚗'} {v.licensePlate})
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
              </div>

              {selectedVehicle && (
                <div className="mt-4 flex items-center gap-3 px-3 py-2.5 bg-background rounded-xl border border-border/50">
                  {selectedVehicle.type === 'bike' ? (
                    <Bike className="w-5 h-5 text-primary shrink-0" />
                  ) : (
                    <Car className="w-5 h-5 text-primary shrink-0" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold truncate">{selectedVehicle.color} {selectedVehicle.make} {selectedVehicle.model}</p>
                    <p className="text-xs text-muted-foreground font-medium">
                      {selectedVehicle.seats} total seat{selectedVehicle.seats > 1 ? 's' : ''} · {maxAvailableSeats} for passengers
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="bg-surface rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-ambient border border-border/40">
              <h3 className="text-xl font-bold tracking-tight mb-6">Ride Parameters</h3>
              <div className="space-y-6">
                <div>
                  <label className="text-xs font-bold uppercase text-muted-foreground tracking-wider mb-2 flex items-center gap-2">
                    <CalendarClock className="w-4 h-4" /> Departure Time
                  </label>
                  <input
                    type="datetime-local"
                    value={departureTime}
                    onChange={(e) => setDepartureTime(e.target.value)}
                    className="w-full bg-background border border-border rounded-xl px-4 py-3.5 text-sm font-semibold focus:ring-2 focus:ring-primary outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase text-muted-foreground tracking-wider mb-2 flex items-center gap-2">
                    <Users className="w-4 h-4" /> Passenger Seats
                  </label>
                  <input
                    type="number"
                    min="1"
                    max={maxAvailableSeats}
                    value={availableSeats}
                    onChange={(e) => setAvailableSeats(e.target.value)}
                    className="w-full bg-background border border-border rounded-xl px-4 py-3.5 text-sm font-semibold focus:ring-2 focus:ring-primary outline-none"
                    required
                  />
                  <p className="text-xs text-muted-foreground mt-2 font-medium">
                    Max {maxAvailableSeats} (1 seat reserved for driver).
                  </p>
                </div>
              </div>
            </div>

            <AnimatePresence>
              {error && (
                <motion.div 
                  initial={{ opacity: 0, y: 10, height: 0 }} 
                  animate={{ opacity: 1, y: 0, height: "auto" }} 
                  exit={{ opacity: 0, y: 10, height: 0 }} 
                  className="mb-4"
                >
                  <div className="bg-destructive text-destructive-foreground p-4 rounded-2xl flex items-start sm:items-center gap-3 font-bold text-sm shadow-md">
                    <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 sm:mt-0" />
                    <p>{error}</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <button
              type="submit"
              disabled={loading || !source || !destination || !selectedVehicle}
              className="tap-snappy w-full py-4 sm:py-5 rounded-2xl bg-primary text-primary-foreground font-black text-lg tracking-wide hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 transition-all shadow-lg shadow-primary/20"
            >
              {loading ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                <>Broadcast Ride <Navigation className="w-5 h-5 fill-current" /></>
              )}
            </button>
          </div>

        </form>
      )}
    </div>
  );
}
