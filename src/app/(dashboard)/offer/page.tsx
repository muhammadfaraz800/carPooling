"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { MapPin, Navigation, CalendarClock, Users, Car, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import DynamicLocationPicker from "@/components/maps/DynamicLocationPicker";
import { motion, AnimatePresence } from "framer-motion";

interface GeoLocation {
  lat: number;
  lng: number;
  address: string;
}

export default function OfferRidePage() {
  const { data: session } = useSession();
  const router = useRouter();
  
  const [source, setSource] = useState<GeoLocation | null>(null);
  const [destination, setDestination] = useState<GeoLocation | null>(null);
  
  // Default to 1 hour from now
  const defaultTime = new Date(Date.now() + 3600000).toISOString().slice(0, 16);
  const [departureTime, setDepartureTime] = useState(defaultTime);
  const [availableSeats, setAvailableSeats] = useState("1");
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // If not logged in or doesn't have a role, don't break but might redirect
  const userRole = (session?.user as any)?.role || "passenger";

  const handleCreateRide = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    
    if (!source || !destination) {
      setError("Please select both your exact Origin and Destination on the maps.");
      return;
    }
    
    if (new Date(departureTime) <= new Date()) {
      setError("Departure time must be strictly in the future.");
      return;
    }
    
    if (Number(availableSeats) < 1) {
      setError("You must offer at least 1 seat.");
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
          availableSeats: Number(availableSeats)
        }),
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || "Failed to broadcast ride");
      }
      
      setSuccess(true);
      setTimeout(() => {
        router.push("/rides"); // Redirect to the live tracking page later
      }, 2000);
      
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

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
          Broadcast your route, share the commute costs, and help fellow students get to campus seamlessly.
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

          {/* Right Column: Ride Details & Submit */}
          <div className="lg:col-span-4 sticky top-10 flex flex-col gap-8">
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
                    <Users className="w-4 h-4" /> Available Seats
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="8"
                    value={availableSeats}
                    onChange={(e) => setAvailableSeats(e.target.value)}
                    className="w-full bg-background border border-border rounded-xl px-4 py-3.5 text-sm font-semibold focus:ring-2 focus:ring-primary outline-none"
                    required
                  />
                  <p className="text-xs text-muted-foreground mt-2 font-medium">Bikes are physically constrained to 1 seat internally.</p>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !source || !destination}
              className="tap-snappy w-full py-5 rounded-2xl bg-primary text-primary-foreground font-black text-lg tracking-wide hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 transition-all shadow-lg shadow-primary/20"
            >
              {loading ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                <>Broadcast Ride <Navigation className="w-5 h-5 fill-current" /></>
              )}
            </button>
            
            {userRole === "passenger" && (
              <div className="bg-background border border-border p-4 rounded-xl text-center shadow-sm">
                <p className="text-sm font-bold text-muted-foreground">Notice</p>
                <p className="text-xs font-medium text-muted-foreground mt-1 text-balance">
                  You are currently marked as a Passenger. You will need a registered Vehicle profile before the system allows you to broadcast.
                </p>
              </div>
            )}
          </div>

        </form>
      )}
    </div>
  );
}
