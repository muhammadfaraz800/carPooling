"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { MapPin, Navigation, CalendarClock, Users, Car, CheckCircle2, AlertCircle, Loader2, ChevronDown, Bike, ShieldAlert } from "lucide-react";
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

  // Fetch user's vehicles on mount
  useEffect(() => {
    async function fetchVehicles() {
      try {
        const res = await fetch("/api/users/vehicle");
        const data = await res.json();
        if (data.success && data.data?.vehicles?.length > 0) {
          setVehicles(data.data.vehicles);
          // Auto-select first vehicle
          const first = data.data.vehicles[0];
          setSelectedVehicle(first);
          setAvailableSeats(String(Math.max(1, first.seats - 1)));
        }
      } catch { }
      finally { setLoadingVehicles(false); }
    }
    fetchVehicles();
  }, []);

  // When vehicle selection changes, update available seats default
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
      setTimeout(() => {
        router.push("/rides");
      }, 2000);
      
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const maxAvailableSeats = selectedVehicle ? Math.max(1, selectedVehicle.seats - 1) : 1;

  // Gate: No vehicles → show blocker
  if (!loadingVehicles && vehicles.length === 0) {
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

  if (loadingVehicles) {
    return (
      <div className="flex items-center justify-center p-20">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="animate-fade-in-up p-4 md:p-8 max-w-5xl mx-auto w-full">
      <div className="mb-10">
        <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-3 flex items-center gap-4">
          <div className="w-12 h-12 bg-primary text-primary-foreground rounded-2xl flex items-center justify-center shadow-lg">
            <Car className="w-6 h-6" />
          </div>
          Offer a Ride
        </h1>
        <p className="text-muted-foreground text-lg md:text-xl font-medium max-w-2xl">
          Broadcast your route, share the commute costs, and help fellow students get to campus.
        </p>
      </div>

      <AnimatePresence>
        {error && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mb-8">
            <div className="bg-destructive/10 text-destructive border border-destructive/20 p-4 rounded-2xl flex items-center gap-3 font-semibold text-sm">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <p>{error}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {success ? (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-success text-success-foreground p-12 rounded-[32px] shadow-2xl flex flex-col items-center justify-center text-center">
          <CheckCircle2 className="w-24 h-24 mb-6" />
          <h2 className="text-3xl font-black tracking-tight mb-2">Ride Active!</h2>
          <p className="text-success-foreground/80 font-medium text-lg max-w-sm">
            Your route has been broadcasted. Redirecting you to the active radar...
          </p>
        </motion.div>
      ) : (
        <form onSubmit={handleCreateRide} className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          
          {/* Left Column: Route Plotting (Maps) */}
          <div className="lg:col-span-8 flex flex-col gap-8">
            <div className="bg-surface rounded-3xl p-6 sm:p-8 shadow-ambient border border-border/40 relative overflow-hidden">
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

            <div className="bg-surface rounded-3xl p-6 sm:p-8 shadow-ambient border border-border/40 relative overflow-hidden">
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
          <div className="lg:col-span-4 sticky top-10 flex flex-col gap-8">
            {/* Vehicle Selector */}
            <div className="bg-surface rounded-3xl p-6 sm:p-8 shadow-ambient border border-border/40">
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

            {/* Ride Parameters */}
            <div className="bg-surface rounded-3xl p-6 sm:p-8 shadow-ambient border border-border/40">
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

            <button
              type="submit"
              disabled={loading || !source || !destination || !selectedVehicle}
              className="tap-snappy w-full py-5 rounded-2xl bg-primary text-primary-foreground font-black text-lg tracking-wide hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 transition-all shadow-lg shadow-primary/20"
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
