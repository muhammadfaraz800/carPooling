"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Clock, Car, Bike, Route, Users, MapPin, Calendar, Loader2 } from "lucide-react";
import RideDetailsModal from "@/components/rides/RideDetailsModal";

interface RideHistory {
  _id: string;
  source: { address: string };
  destination: { address: string };
  departureTime: string;
  availableSeats: number;
  costPerKm: number;
  status: string;
  route: { distanceKm: number; estimatedDuration: number };
  vehicle?: { make: string; model: string; type: string; color: string; licensePlate: string };
  createdAt: string;
}

const statusConfig: Record<string, { label: string; classes: string }> = {
  completed: { label: "Completed", classes: "bg-success/20 text-success-foreground" },
  cancelled: { label: "Cancelled", classes: "bg-destructive/10 text-destructive" },
  scheduled: { label: "Scheduled", classes: "bg-primary/10 text-primary" },
  active: { label: "In Progress", classes: "bg-yellow-500/10 text-yellow-600" },
};

export default function HistoryPage() {
  const [rides, setRides] = useState<RideHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRide, setSelectedRide] = useState<RideHistory | null>(null);

  useEffect(() => {
    async function fetchHistory() {
      try {
        const res = await fetch("/api/rides?mine=true");
        const data = await res.json();
        if (data.rides) {
          // Show all rides except currently active/scheduled (those belong on Offer page)
          const pastRides = data.rides.filter(
            (r: RideHistory) => r.status === 'completed' || r.status === 'cancelled'
          );
          setRides(pastRides);
        }
      } catch { }
      finally { setLoading(false); }
    }
    fetchHistory();
  }, []);

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleString("en-PK", {
      weekday: "short", month: "short", day: "numeric",
      hour: "2-digit", minute: "2-digit", hour12: true,
    });

  return (
    <>
      <div className="animate-fade-in-up p-4 sm:p-6 md:p-8 max-w-4xl mx-auto w-full">
      <header className="mb-8 sm:mb-10">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight mb-2 sm:mb-3 flex items-center gap-3 sm:gap-4">
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-background rounded-xl sm:rounded-2xl flex items-center justify-center shadow-sm border border-border shrink-0">
            <Clock className="w-5 h-5 sm:w-6 sm:h-6 text-foreground" />
          </div>
          Ride History
        </h1>
        <p className="text-muted-foreground font-medium text-sm sm:text-base">
          All your past rides — completed and cancelled.
        </p>
      </header>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      ) : rides.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-center py-16 px-4 bg-surface rounded-3xl border border-border/40 shadow-ambient">
          <div className="w-16 h-16 bg-background rounded-full flex items-center justify-center mb-6 shadow-sm border border-border">
            <Route className="w-8 h-8 text-muted-foreground" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight mb-3">No Past Rides</h2>
          <p className="text-muted-foreground max-w-sm font-medium">
            Once you complete or cancel a ride, it will appear here for your records.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-sm font-bold text-muted-foreground mb-4">
            {rides.length} ride{rides.length !== 1 ? 's' : ''} in history
          </p>

          {rides.map((ride, i) => {
            const cfg = statusConfig[ride.status] || statusConfig.completed;
            return (
              <motion.div
                key={ride._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                onClick={() => setSelectedRide(ride)}
                className="bg-surface rounded-2xl p-4 sm:p-5 shadow-ambient border border-border/40 hover:border-primary/30 transition-all cursor-pointer tap-snappy"
              >
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 sm:gap-3 mb-3">
                  <div className="flex items-center gap-2">
                    <span className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md ${cfg.classes}`}>
                      {cfg.label}
                    </span>
                    <span className="text-[10px] font-medium text-muted-foreground">
                      {formatDate(ride.departureTime)}
                    </span>
                  </div>
                  {ride.vehicle && (
                    <span className="text-[10px] font-medium text-muted-foreground flex items-center gap-1 shrink-0">
                      {ride.vehicle.type === 'bike' ? <Bike className="w-3 h-3" /> : <Car className="w-3 h-3" />}
                      {ride.vehicle.make} {ride.vehicle.model}
                    </span>
                  )}
                </div>

                {/* Route */}
                <div className="flex items-start gap-2.5 mb-3">
                  <div className="flex flex-col items-center gap-0.5 pt-1 shrink-0">
                    <div className="w-2.5 h-2.5 rounded-full bg-primary" />
                    <div className="w-0.5 h-5 bg-border" />
                    <div className="w-2.5 h-2.5 rounded-full bg-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate">{ride.source.address || "Origin"}</p>
                    <div className="h-2" />
                    <p className="text-sm font-semibold truncate">{ride.destination.address || "Destination"}</p>
                  </div>
                </div>

                {/* Stats */}
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-muted-foreground">
                  <span className="inline-flex items-center gap-1 bg-background rounded-md px-2 py-1 border border-border/50">
                    <Route className="w-3 h-3" /> {ride.route.distanceKm} km · ~{ride.route.estimatedDuration} min
                  </span>
                  <span className="inline-flex items-center gap-1 bg-background rounded-md px-2 py-1 border border-border/50">
                    <Users className="w-3 h-3" /> {ride.availableSeats} seat{ride.availableSeats !== 1 ? 's' : ''}
                  </span>
                  <span className="inline-flex items-baseline gap-0.5 bg-background rounded-md px-2 py-1 border border-border/50">
                    Rs. {(() => {
                      const calculated = Math.round(ride.costPerKm * ride.route.distanceKm);
                      const min = ride.vehicle?.type === 'bike' ? 30 : 100;
                      return Math.max(min, calculated);
                    })()}
                    {(() => {
                      const calculated = Math.round(ride.costPerKm * ride.route.distanceKm);
                      const min = ride.vehicle?.type === 'bike' ? 30 : 100;
                      if (calculated > min) {
                        return <span className="text-[10px] text-muted-foreground ml-0.5">@{ride.costPerKm}/km</span>;
                      }
                      return null;
                    })()}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
      </div>

      {/* Detail Modal */}
      <RideDetailsModal ride={selectedRide} onClose={() => setSelectedRide(null)} />
    </>
  );
}
