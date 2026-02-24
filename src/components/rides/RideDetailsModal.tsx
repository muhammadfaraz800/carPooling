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
      weekday: "long", month: "long", day: "numeric",
      hour: "2-digit", minute: "2-digit", hour12: true,
    });

  const calculatedCost = Math.round((ride.costPerKm || 0) * (ride.route?.distanceKm || 0));
  const minCost = ride.vehicle?.type === 'bike' ? 30 : 100;
  const totalCost = Math.max(minCost, calculatedCost);

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6"
      >
        <div className="absolute inset-0 bg-foreground/20 backdrop-blur-sm transition-opacity" onClick={onClose} />
        
        <motion.div 
          initial={{ scale: 0.95, opacity: 0, y: 20 }} 
          animate={{ scale: 1, opacity: 1, y: 0 }} 
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          className="relative w-full max-w-lg bg-surface rounded-3xl shadow-2xl border border-border p-6 sm:p-8 max-h-[90vh] overflow-y-auto no-scrollbar flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-2xl font-black tracking-tight flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/10 text-primary rounded-xl flex items-center justify-center">
                <Route className="w-5 h-5" />
              </div>
              Ride Details
            </h3>
            <button onClick={onClose} className="w-8 h-8 bg-background rounded-full flex items-center justify-center hover:bg-border transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>
          
          <div className="space-y-6">
            {/* Driver & Vehicle */}
            <div className="bg-background rounded-2xl p-5 border border-border/50">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h4 className="text-xs font-bold uppercase text-muted-foreground tracking-wider mb-1">Driver</h4>
                  <p className="font-bold text-foreground flex items-center gap-2">
                    <User className="w-4 h-4 text-muted-foreground" />
                    {ride.driver?.name || "You (Driver)"}
                  </p>
                </div>
                {ride.vehicle && (
                  <div className="text-right">
                    <h4 className="text-xs font-bold uppercase text-muted-foreground tracking-wider mb-1">Vehicle</h4>
                    <p className="font-bold text-foreground flex items-center justify-end gap-1.5 capitalize">
                      {ride.vehicle.type === 'bike' ? <Bike className="w-4 h-4 text-muted-foreground" /> : <Car className="w-4 h-4 text-muted-foreground" />}
                      {ride.vehicle.make} {ride.vehicle.model}
                    </p>
                    <p className="text-xs font-mono font-bold text-primary mt-0.5 tracking-wider">{ride.vehicle.licensePlate}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Timing */}
            <div className="flex items-center gap-4 bg-background rounded-2xl p-5 border border-border/50">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold uppercase text-muted-foreground tracking-wider mb-1">Departure</h4>
                <p className="font-bold text-sm sm:text-base leading-tight text-foreground">{formatDate(ride.departureTime)}</p>
              </div>
            </div>

            {/* Locations */}
            <div className="bg-background rounded-2xl p-5 border border-border/50 relative">
              <div className="absolute left-[33px] top-[46px] bottom-[46px] w-[2px] bg-border" />
              
              <div className="flex items-start gap-4 mb-6 relative">
                <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center shrink-0 border-4 border-background z-10">
                  <span className="w-1.5 h-1.5 bg-background rounded-full" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold uppercase text-muted-foreground tracking-wider mb-1">Origin</h4>
                  <p className="font-bold text-sm sm:text-base text-foreground break-words">{ride.source.address || "Origin"}</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4 relative">
                <div className="w-7 h-7 rounded-full bg-foreground flex items-center justify-center shrink-0 border-4 border-background z-10">
                  <MapPin className="w-3 h-3 text-background absolute" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold uppercase text-muted-foreground tracking-wider mb-1">Destination</h4>
                  <p className="font-bold text-sm sm:text-base text-foreground break-words">{ride.destination.address || "Destination"}</p>
                </div>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-background rounded-2xl p-4 border border-border/50 text-center">
                <Users className="w-5 h-5 mx-auto mb-2 text-muted-foreground" />
                <h4 className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider mb-1">Seats Available</h4>
                <p className="font-black text-lg">{ride.availableSeats}</p>
              </div>
              <div className="bg-background rounded-2xl p-4 border border-border/50 text-center">
                <Route className="w-5 h-5 mx-auto mb-2 text-muted-foreground" />
                <h4 className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider mb-1">Distance & Time</h4>
                <p className="font-bold text-sm">{ride.route?.distanceKm || 0} km</p>
                <p className="font-semibold text-xs text-muted-foreground">~{ride.route?.estimatedDuration || 0} min</p>
              </div>
            </div>

            {/* Cost */}
            <div className="bg-primary/5 rounded-2xl p-5 border border-primary/20 flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold uppercase text-primary tracking-wider mb-1">Total Cost</h4>
                {calculatedCost > minCost ? (
                  <p className="text-sm font-semibold text-muted-foreground">Rate: PKR {ride.costPerKm}/km</p>
                ) : (
                  <p className="text-xs font-semibold text-muted-foreground">Minimum fare applied</p>
                )}
              </div>
              <div className="text-right">
                <p className="text-3xl font-black text-primary">Rs. {totalCost}</p>
              </div>
            </div>

          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
