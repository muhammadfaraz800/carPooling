"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, MapPin, Calendar, Clock, Users, Car, Bike, Navigation, Loader2, Filter, X, Route } from "lucide-react";
import DynamicLocationPicker from "@/components/maps/DynamicLocationPicker";
import RideDetailsModal from "@/components/rides/RideDetailsModal";

interface GeoLocation {
  lat: number;
  lng: number;
  address: string;
}

interface RideResult {
  _id: string;
  source: { coordinates: number[]; address: string };
  destination: { coordinates: number[]; address: string };
  departureTime: string;
  availableSeats: number;
  costPerKm: number;
  route: { distanceKm: number; estimatedDuration: number };
  status: string;
  driver: { name: string; gender: string; rating?: { average: number } };
  vehicle: { make: string; model: string; type: string; color: string; seats: number; licensePlate: string };
}

export default function RidesPage() {
  const { data: session } = useSession();

  const [rides, setRides] = useState<RideResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  // Filter states
  const [originFilter, setOriginFilter] = useState<GeoLocation | null>(null);
  const [destFilter, setDestFilter] = useState<GeoLocation | null>(null);
  const [dateFilter, setDateFilter] = useState("");
  const [showAll, setShowAll] = useState(true);

  // Modal State
  const [selectedRide, setSelectedRide] = useState<RideResult | null>(null);

  // Load all rides on mount
  useEffect(() => {
    searchRides(true);
  }, []);

  const searchRides = useCallback(async (fetchAll = false) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();

      if (fetchAll || showAll) {
        params.set("all", "true");
      }

      if (originFilter && !fetchAll) {
        params.set("lat", String(originFilter.lat));
        params.set("lng", String(originFilter.lng));
        params.set("radius", "15");
      }

      if (destFilter && !fetchAll) {
        params.set("destLat", String(destFilter.lat));
        params.set("destLng", String(destFilter.lng));
      }

      if (dateFilter) {
        params.set("date", dateFilter);
      }

      const res = await fetch(`/api/rides?${params.toString()}`);
      const data = await res.json();

      if (data.rides) {
        setRides(data.rides);
      }
    } catch {
      setRides([]);
    } finally {
      setLoading(false);
    }
  }, [originFilter, destFilter, dateFilter, showAll]);

  const handleSearch = () => {
    setShowAll(false);
    searchRides(false);
  };

  const handleShowAll = () => {
    setShowAll(true);
    setOriginFilter(null);
    setDestFilter(null);
    setDateFilter("");
    searchRides(true);
  };

  const formatTime = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleString("en-PK", {
      month: "short", day: "numeric",
      hour: "2-digit", minute: "2-digit",
      hour12: true,
    });
  };

  return (
    <>
      <div className="animate-fade-in-up p-4 sm:p-6 md:p-8 max-w-5xl mx-auto w-full">
      <header className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight mb-2 sm:mb-3">Find a Ride</h1>
        <p className="text-muted-foreground font-medium text-sm sm:text-base">
          Search for student-driven rides heading your way — today or plan ahead for another city.
        </p>
      </header>

      {/* Search Controls */}
      <div className="bg-surface rounded-3xl p-5 sm:p-6 shadow-ambient border border-border/40 mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Filter className="w-4 h-4" /> Filters
          </h2>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setShowFilters(!showFilters)}
              className="text-xs font-bold text-primary hover:underline"
            >
              {showFilters ? "Hide" : "Show"} Filters
            </button>
            <span className="text-border">|</span>
            <button
              type="button"
              onClick={handleShowAll}
              className="text-xs font-bold text-muted-foreground hover:text-foreground"
            >
              Show All Rides
            </button>
          </div>
        </div>

        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                {/* Origin */}
                <div>
                  <label className="text-xs font-bold uppercase text-muted-foreground tracking-wider mb-3 flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5" /> Your Pickup Area
                  </label>
                  <DynamicLocationPicker
                    onLocationSelect={setOriginFilter}
                    placeholder="Where to start? (e.g. F-8, COMSATS)..."
                  />
                </div>

                {/* Destination */}
                <div>
                  <label className="text-xs font-bold uppercase text-muted-foreground tracking-wider mb-3 flex items-center gap-2">
                    <Navigation className="w-3.5 h-3.5" /> Destination Area
                  </label>
                  <DynamicLocationPicker
                    onLocationSelect={setDestFilter}
                    placeholder="Where to go? (e.g. Blue Area, G-9)..."
                  />
                </div>
              </div>

              {/* Date Filter */}
              <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <div className="flex-1">
                  <label className="text-xs font-bold uppercase text-muted-foreground tracking-wider mb-2 flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5" /> Travel Date
                  </label>
                  <input
                    type="date"
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                    className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm font-semibold focus:ring-2 focus:ring-primary outline-none"
                  />
                </div>
                <div className="flex items-end w-full sm:w-auto mt-2 sm:mt-0">
                  <button
                    type="button"
                    onClick={handleSearch}
                    disabled={loading}
                    className="tap-snappy w-full sm:w-auto justify-center px-8 py-3 sm:py-3.5 bg-primary text-primary-foreground rounded-xl font-bold text-sm flex items-center gap-2 hover:opacity-90 disabled:opacity-50"
                  >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                    Search Rides
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Results */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      ) : rides.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-center py-16 px-4 bg-surface rounded-3xl border border-border/40 shadow-ambient">
          <div className="w-16 h-16 bg-background rounded-full flex items-center justify-center mb-6 shadow-sm border border-border">
            <Route className="w-8 h-8 text-muted-foreground" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight mb-3">No Rides Found</h2>
          <p className="text-muted-foreground max-w-sm mb-6 font-medium">
            {showAll
              ? "No active rides at the moment. Check back later or try a different date."
              : "No rides match your filters. Try expanding the search radius or show all rides."}
          </p>
          {!showAll && (
            <button onClick={handleShowAll} className="tap-snappy text-sm font-bold text-primary hover:underline">
              ← Show All Rides
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-sm font-bold text-muted-foreground mb-2">
            {rides.length} ride{rides.length !== 1 ? 's' : ''} available
          </p>

          {rides.map((ride) => (
            <motion.div
              key={ride._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={() => setSelectedRide(ride)}
              className="bg-surface rounded-2xl p-5 sm:p-6 shadow-ambient border border-border/40 hover:border-primary/30 transition-all cursor-pointer tap-snappy"
            >
              <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                {/* Route Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start gap-3 mb-3">
                    <div className="flex flex-col items-center gap-1 pt-1 shrink-0">
                      <div className="w-3 h-3 rounded-full bg-primary border-2 border-primary" />
                      <div className="w-0.5 h-8 bg-border" />
                      <div className="w-3 h-3 rounded-full border-2 border-foreground bg-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-foreground truncate">{ride.source.address || "Origin"}</p>
                      <div className="h-5" />
                      <p className="text-sm font-bold text-foreground truncate">{ride.destination.address || "Destination"}</p>
                    </div>
                  </div>

                  {/* Meta Row */}
                  <div className="flex flex-wrap items-center gap-3 mt-4">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-background border border-border rounded-lg px-2.5 py-1.5">
                      <Clock className="w-3 h-3" /> {formatTime(ride.departureTime)}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-background border border-border rounded-lg px-2.5 py-1.5">
                      <Route className="w-3 h-3" /> {ride.route.distanceKm} km · ~{ride.route.estimatedDuration} min
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-primary/10 text-primary border border-primary/20 rounded-lg px-2.5 py-1.5">
                      <Users className="w-3 h-3" /> {ride.availableSeats} seat{ride.availableSeats > 1 ? 's' : ''}
                    </span>
                  </div>
                </div>

                {/* Driver + Vehicle Info (Right Side) */}
                <div className="sm:text-right shrink-0 mt-4 sm:mt-0 pt-4 sm:pt-0 border-t sm:border-t-0 sm:pl-4 sm:border-l border-border/50">
                  <p className="text-sm font-bold text-foreground">{ride.driver?.name || "Driver"}</p>
                  <div className="flex items-center gap-1.5 sm:justify-end mt-1">
                    {ride.vehicle?.type === 'bike' ? (
                      <Bike className="w-3.5 h-3.5 text-muted-foreground" />
                    ) : (
                      <Car className="w-3.5 h-3.5 text-muted-foreground" />
                    )}
                    <span className="text-xs font-medium text-muted-foreground capitalize">
                      {ride.vehicle?.color} {ride.vehicle?.make} {ride.vehicle?.model}
                    </span>
                  </div>
                  <p className="text-xs font-mono font-bold text-muted-foreground mt-1 tracking-wider">
                    {ride.vehicle?.licensePlate}
                  </p>
                  <p className="text-lg font-black text-primary flex items-baseline justify-end gap-1 mt-2">
                    Rs. {(() => {
                      const calculated = Math.round(ride.costPerKm * ride.route.distanceKm);
                      const min = ride.vehicle?.type === 'bike' ? 30 : 100;
                      return Math.max(min, calculated);
                    })()}
                    {(() => {
                      const calculated = Math.round(ride.costPerKm * ride.route.distanceKm);
                      const min = ride.vehicle?.type === 'bike' ? 30 : 100;
                      if (calculated > min) {
                        return <span className="text-xs text-muted-foreground font-semibold">@{ride.costPerKm}/km</span>;
                      }
                      return null;
                    })()}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
      </div>

      {/* Detail Modal */}
      <RideDetailsModal ride={selectedRide} onClose={() => setSelectedRide(null)} />
    </>
  );
}
