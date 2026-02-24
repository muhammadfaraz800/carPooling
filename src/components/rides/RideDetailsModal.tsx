import { motion, AnimatePresence } from "framer-motion";
import { X, MapPin, Navigation, Clock, Car, Bike, Users, Route, Calendar, User } from "lucide-react";

interface RideDetailsModalProps {
  ride: any;
  onClose: () => void;
}

export default function RideDetailsModal({ ride, onClose }: RideDetailsModalProps) {
  if (!ride) return null;

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleString("en-PK", {
      weekday: "short", month: "short", day: "numeric",
      hour: "2-digit", minute: "2-digit", hour12: true,
    });

  const calculatedCost = Math.round((ride.costPerKm || 0) * (ride.route?.distanceKm || 0));
  const minCost = ride.vehicle?.type === 'bike' ? 30 : 100;
  const totalCost = Math.max(minCost, calculatedCost);

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex p-4 sm:p-6 overflow-y-auto"
      >
        <div className="fixed inset-0 bg-foreground/20 backdrop-blur-sm transition-opacity" onClick={onClose} />
        
        <motion.div 
          initial={{ scale: 0.95, opacity: 0, y: 20 }} 
          animate={{ scale: 1, opacity: 1, y: 0 }} 
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          className="relative m-auto w-full max-w-lg bg-surface rounded-2xl shadow-2xl border border-border p-5 sm:p-6 flex flex-col"
        >
          {/* Header */}
          <div className="flex items-start sm:items-center justify-between mb-5">
            <div className="flex flex-wrap items-center gap-2 sm:gap-3 pr-2">
              <div className="w-8 h-8 bg-primary/10 text-primary rounded-lg flex items-center justify-center shrink-0">
                <Route className="w-4 h-4" />
              </div>
              <h3 className="text-xl font-black tracking-tight">
                Ride Details
              </h3>
              
              {ride.status === 'cancelled' && (
                <span className="px-2 py-0.5 rounded-md bg-destructive/10 text-destructive text-[10px] uppercase font-black tracking-wider border border-destructive/20 ml-1 shrink-0">
                  Cancelled
                </span>
              )}
              {ride.status === 'completed' && (
                <span className="px-2 py-0.5 rounded-md bg-success/10 text-success text-[10px] uppercase font-black tracking-wider border border-success/20 ml-1 shrink-0">
                  Completed
                </span>
              )}
              {ride.status === 'active' && (
                <span className="px-2 py-0.5 rounded-md bg-primary/10 text-primary text-[10px] uppercase font-black tracking-wider border border-primary/20 ml-1 shrink-0">
                  Ongoing
                </span>
              )}
            </div>
            <button onClick={onClose} className="w-7 h-7 bg-background rounded-full flex items-center justify-center hover:bg-border transition-colors shrink-0">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          
          <div className="space-y-3">
            {/* Driver & Vehicle */}
            <div className="bg-background rounded-xl p-3.5 border border-border/50">
              <div className="flex flex-row items-center justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <h4 className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider mb-0.5">Driver</h4>
                  <p className="font-bold text-sm text-foreground flex items-center gap-1.5 truncate">
                    <User className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                    <span className="truncate">{ride.driver?.name || "You (Driver)"}</span>
                  </p>
                </div>
                {ride.vehicle && (
                  <div className="text-right flex-1 min-w-0">
                    <h4 className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider mb-0.5">Vehicle</h4>
                    <p className="font-bold text-sm text-foreground flex items-center justify-end gap-1.5 capitalize truncate">
                      {ride.vehicle.type === 'bike' ? <Bike className="w-3.5 h-3.5 text-muted-foreground shrink-0" /> : <Car className="w-3.5 h-3.5 text-muted-foreground shrink-0" />}
                      <span className="truncate">{ride.vehicle.make} {ride.vehicle.model}</span>
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Timing */}
            <div className="flex items-center gap-3 bg-background rounded-xl p-3.5 border border-border/50">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                <Calendar className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider mb-0.5">Departure</h4>
                <p className="font-bold text-sm leading-tight text-foreground">{formatDate(ride.departureTime)}</p>
              </div>
            </div>

            {/* Locations */}
            <div className="bg-background rounded-xl p-4 border border-border/50 relative">
              <div className="absolute left-[27px] top-[34px] bottom-[34px] w-[2px] bg-border" />
              
              <div className="flex items-start gap-3 mb-4 relative">
                <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center shrink-0 border-[3px] border-background z-10 mt-0.5">
                  <span className="w-1 h-1 bg-background rounded-full" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider mb-0.5">Origin</h4>
                  <p className="font-bold text-sm text-foreground break-words leading-tight">{ride.source.address || "Origin"}</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3 relative">
                <div className="w-5 h-5 rounded-full bg-foreground flex items-center justify-center shrink-0 border-[3px] border-background z-10 mt-0.5">
                  <MapPin className="w-2.5 h-2.5 text-background absolute" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider mb-0.5">Destination</h4>
                  <p className="font-bold text-sm text-foreground break-words leading-tight">{ride.destination.address || "Destination"}</p>
                </div>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-background rounded-xl p-3 border border-border/50 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center shrink-0">
                  <Users className="w-4 h-4 text-foreground" />
                </div>
                <div>
                  <h4 className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider mb-0.5">Seats</h4>
                  <p className="font-black text-sm leading-none">{ride.availableSeats}</p>
                </div>
              </div>
              <div className="bg-background rounded-xl p-3 border border-border/50 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center shrink-0">
                  <Route className="w-4 h-4 text-foreground" />
                </div>
                <div>
                  <h4 className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider mb-0.5">Dist. & Time</h4>
                  <p className="font-black text-sm leading-none flex items-center gap-1.5">
                    {ride.route?.distanceKm || 0}k 
                    <span className="text-xs text-muted-foreground font-semibold">~{ride.route?.estimatedDuration || 0}m</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Cost */}
            <div className="bg-primary/5 rounded-xl p-4 border border-primary/20 flex items-center justify-between">
              <div>
                <h4 className="text-[10px] font-bold uppercase text-primary tracking-wider mb-0.5">Total Cost</h4>
                {calculatedCost > minCost ? (
                  <p className="text-xs font-semibold text-muted-foreground">Rate: PKR {ride.costPerKm}/km</p>
                ) : (
                  <p className="text-[10px] font-semibold text-muted-foreground">Minimum fare applied</p>
                )}
              </div>
              <div className="text-right">
                <p className="text-2xl font-black text-primary">Rs. {totalCost}</p>
              </div>
            </div>

          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
