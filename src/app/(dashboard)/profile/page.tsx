"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";
import { User, ShieldCheck, Car, LogOut, Loader2, Save, X, Edit2 } from "lucide-react";

interface VehicleForm {
  make: string; model: string; year: string; color: string;
  licensePlate: string; fuelType: string; avgKmPerLiter: string; seats: string;
}

export default function ProfilePage() {
  const { data: session } = useSession();
  const [editing, setEditing] = useState(false);
  const [profileForm, setProfileForm] = useState({ name: "", phone: "" });
  const [vehicleForm, setVehicleForm] = useState<VehicleForm>({
    make: "", model: "", year: "", color: "",
    licensePlate: "", fuelType: "petrol", avgKmPerLiter: "", seats: "",
  });
  const [vehicle, setVehicle] = useState<VehicleForm | null>(null);
  const [showVehicle, setShowVehicle] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(false);

  useEffect(() => { fetchProfile(); }, []);

  const fetchProfile = async () => {
    try {
      const res = await fetch("/api/users");
      const data = await res.json();
      if (data.success) {
        setProfileForm({ name: data.data.user.name, phone: data.data.user.phone });
        if (data.data.vehicle) {
          setVehicle(data.data.vehicle);
          setVehicleForm({
            make: data.data.vehicle.make || "", model: data.data.vehicle.model || "",
            year: data.data.vehicle.year?.toString() || "", color: data.data.vehicle.color || "",
            licensePlate: data.data.vehicle.licensePlate || "", fuelType: data.data.vehicle.fuelType || "petrol",
            avgKmPerLiter: data.data.vehicle.avgKmPerLiter?.toString() || "", seats: data.data.vehicle.seats?.toString() || "",
          });
        }
      }
    } catch { }
  };

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/users", {
        method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profileForm),
      });
      const data = await res.json();
      if (data.success) {
        setMessage({ type: "success", text: "Profile updated successfully." });
        setEditing(false);
      } else {
        setMessage({ type: "error", text: data.error });
      }
    } catch {
      setMessage({ type: "error", text: "Failed to update profile." });
    } finally {
      setLoading(false);
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    }
  };

  const handleVehicleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/users/vehicle", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...vehicleForm,
          year: parseInt(vehicleForm.year), avgKmPerLiter: parseFloat(vehicleForm.avgKmPerLiter), seats: parseInt(vehicleForm.seats),
        }),
      });
      const data = await res.json();
      if (data.success) {
        setMessage({ type: "success", text: "Vehicle saved! You are now a driver." });
        setVehicle(data.data.vehicle);
        setShowVehicle(false);
      } else {
        setMessage({ type: "error", text: data.error });
      }
    } catch {
      setMessage({ type: "error", text: "Failed to save vehicle." });
    } finally {
      setLoading(false);
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    }
  };

  const userRole = (session?.user as { role?: string })?.role || "passenger";
  const userInitials = profileForm.name ? profileForm.name.charAt(0).toUpperCase() : "?";

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="p-6 md:p-12 max-w-4xl mx-auto">
      
      <header className="mb-10">
        <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tight mb-3">Profile</h1>
        <p className="text-muted-foreground font-medium text-lg">Manage your personal information and vehicle details.</p>
      </header>

      <AnimatePresence>
        {message.text && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mb-8">
            <div className={`p-4 rounded-xl font-medium text-sm border ${message.type === "success" ? "bg-success text-success-foreground border-success-foreground/20" : "bg-destructive text-destructive-foreground border-destructive-foreground/20"}`}>
              {message.text}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Profile Card */}
        <div className="lg:col-span-5 flex flex-col gap-8">
          <div className="bg-surface rounded-3xl p-8 shadow-ambient border border-border/40 relative overflow-hidden">
            {/* Ambient Background decoration */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-background rounded-bl-[100px] -z-0 opacity-50" />
            
            <div className="relative z-10">
              <div className="flex items-start gap-4 mb-8">
                <div className="w-20 h-20 rounded-[24px] bg-primary text-primary-foreground flex items-center justify-center text-3xl font-extrabold shadow-lg">
                  {userInitials}
                </div>
                <div>
                  <h2 className="text-2xl font-bold tracking-tight">{profileForm.name || "Loading..."}</h2>
                  <p className="text-muted-foreground text-sm font-medium">{session?.user?.email}</p>
                  
                  <div className={`mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${userRole === "driver" ? "bg-primary text-primary-foreground" : "bg-background border border-border text-muted-foreground"}`}>
                    {userRole === "driver" ? <Car className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
                    {userRole}
                  </div>
                </div>
              </div>

              {editing ? (
                <form onSubmit={handleProfileUpdate} className="space-y-4">
                  <div>
                    <label className="text-xs font-bold uppercase text-muted-foreground tracking-wider mb-2 block">Name</label>
                    <input value={profileForm.name} onChange={(e) => setProfileForm(p => ({...p, name: e.target.value}))} className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-primary outline-none" required />
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase text-muted-foreground tracking-wider mb-2 block">Phone</label>
                    <input value={profileForm.phone} onChange={(e) => setProfileForm(p => ({...p, phone: e.target.value.replace(/\D/g, '').slice(0, 11)}))} className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-primary outline-none" required maxLength={11} />
                  </div>
                  <div className="flex gap-2 pt-2">
                    <button type="submit" disabled={loading} className="tap-snappy flex-1 bg-primary text-primary-foreground py-3 rounded-xl font-bold text-sm bg-opacity-100 hover:opacity-90 flex items-center justify-center gap-2">
                      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Save className="w-4 h-4"/> Save</>}
                    </button>
                    <button type="button" onClick={() => setEditing(false)} className="tap-snappy flex-1 bg-background text-foreground border border-border py-3 rounded-xl font-bold text-sm hover:bg-border/50 flex items-center justify-center gap-2">
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-6">
                  <div className="bg-background rounded-xl p-4 border border-border/50">
                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">Phone Number</p>
                    <p className="font-semibold text-foreground">{profileForm.phone || "Not set"}</p>
                  </div>
                  
                  <button onClick={() => setEditing(true)} className="tap-snappy w-full py-3.5 rounded-xl border-2 border-primary text-primary font-bold text-sm hover:bg-primary hover:text-primary-foreground transition-all flex items-center justify-center gap-2">
                    <Edit2 className="w-4 h-4" /> Edit Profile
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Vehicle Section */}
        <div className="lg:col-span-7">
          <div className="bg-surface rounded-3xl p-8 lg:p-10 shadow-ambient border border-border/40 min-h-full">
            <h3 className="text-xl font-bold mb-8 flex items-center gap-3">
              <div className="w-10 h-10 bg-background rounded-xl flex items-center justify-center border border-border">
                <Car className="w-5 h-5 text-foreground" />
              </div>
              Vehicle Details
            </h3>

            {vehicle ? (
              <div className="space-y-8">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {[
                    { l: "Make & Model", v: `${vehicle.make} ${vehicle.model}` },
                    { l: "Year", v: vehicle.year },
                    { l: "Color", v: vehicle.color },
                    { l: "Plate", v: vehicle.licensePlate.toUpperCase(), highlight: true },
                    { l: "Fuel", v: vehicle.fuelType, capitalize: true },
                    { l: "Efficiency", v: `${vehicle.avgKmPerLiter} km/L` },
                    { l: "Seats", v: vehicle.seats },
                  ].map((item, i) => (
                    <div key={i} className={`bg-background rounded-xl p-4 border border-border/50 flex flex-col justify-center ${item.highlight ? 'col-span-2 sm:col-span-1 border-primary/20 bg-primary/5' : ''}`}>
                      <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest mb-1.5">{item.l}</p>
                      <p className={`font-semibold text-foreground ${item.capitalize ? 'capitalize' : ''} ${item.highlight ? 'text-lg font-mono tracking-wider text-primary' : 'text-base'}`}>
                        {item.v}
                      </p>
                    </div>
                  ))}
                </div>
                
                <button onClick={() => setShowVehicle(true)} className="tap-snappy w-fit px-8 py-3.5 rounded-xl bg-background border border-border text-foreground font-bold text-sm hover:border-primary transition-all flex items-center justify-center gap-2">
                  <Edit2 className="w-4 h-4" /> Update Vehicle
                </button>
              </div>
            ) : (
              <div className="text-center py-12 px-4 bg-background border border-border/50 rounded-2xl">
                <div className="w-16 h-16 bg-surface rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
                  <span className="text-3xl opacity-50">🚗</span>
                </div>
                <h4 className="text-lg font-bold mb-2">Become a Driver</h4>
                <p className="text-muted-foreground text-sm max-w-sm mx-auto mb-8">
                  Add your vehicle details to start offering rides and sharing your commute costs.
                </p>
                <button onClick={() => setShowVehicle(true)} className="tap-snappy bg-primary text-primary-foreground px-8 py-3.5 rounded-xl font-bold text-sm hover:opacity-90">
                  Register Vehicle
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Vehicle Form Modal */}
      <AnimatePresence>
        {showVehicle && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6"
          >
            <div className="absolute inset-0 bg-foreground/10 backdrop-blur-md glass-tone" onClick={() => setShowVehicle(false)} />
            
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="relative w-full max-w-lg bg-surface rounded-3xl shadow-2xl border border-border p-6 sm:p-10 max-h-[90vh] overflow-y-auto no-scrollbar"
            >
              <button onClick={() => setShowVehicle(false)} className="absolute top-6 right-6 w-8 h-8 bg-background rounded-full flex items-center justify-center hover:bg-border transition-colors">
                <X className="w-4 h-4" />
              </button>
              
              <h3 className="text-2xl font-bold mb-8">{vehicle ? "Update Vehicle" : "Register Vehicle"}</h3>
              
              <form onSubmit={handleVehicleSave} className="space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold uppercase text-muted-foreground tracking-wider mb-2 block">Make</label>
                    <input placeholder="Toyota" value={vehicleForm.make} onChange={(e) => setVehicleForm(v => ({...v, make: e.target.value}))} className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-primary outline-none" required />
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase text-muted-foreground tracking-wider mb-2 block">Model</label>
                    <input placeholder="Corolla" value={vehicleForm.model} onChange={(e) => setVehicleForm(v => ({...v, model: e.target.value}))} className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-primary outline-none" required />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold uppercase text-muted-foreground tracking-wider mb-2 block">Year</label>
                    <input type="number" placeholder="2020" value={vehicleForm.year} onChange={(e) => setVehicleForm(v => ({...v, year: e.target.value}))} className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-primary outline-none" required />
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase text-muted-foreground tracking-wider mb-2 block">Color</label>
                    <input placeholder="White" value={vehicleForm.color} onChange={(e) => setVehicleForm(v => ({...v, color: e.target.value}))} className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-primary outline-none" required />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-muted-foreground tracking-wider mb-2 block">License Plate</label>
                  <input placeholder="ISB-1234" value={vehicleForm.licensePlate} onChange={(e) => setVehicleForm(v => ({...v, licensePlate: e.target.value.toUpperCase()}))} className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm font-bold font-mono tracking-widest focus:ring-2 focus:ring-primary outline-none" required />
                </div>
                
                <div>
                  <label className="text-xs font-bold uppercase text-muted-foreground tracking-wider mb-2 block">Fuel Type</label>
                  <select value={vehicleForm.fuelType} onChange={(e) => setVehicleForm(v => ({...v, fuelType: e.target.value}))} className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-primary outline-none appearance-none" required>
                    <option value="petrol">Petrol</option>
                    <option value="diesel">Diesel</option>
                    <option value="cng">CNG</option>
                    <option value="electric">Electric</option>
                  </select>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold uppercase text-muted-foreground tracking-wider mb-2 block">Avg. km/L</label>
                    <input type="number" step="0.1" placeholder="12" value={vehicleForm.avgKmPerLiter} onChange={(e) => setVehicleForm(v => ({...v, avgKmPerLiter: e.target.value}))} className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-primary outline-none" required />
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase text-muted-foreground tracking-wider mb-2 block">Total Seats</label>
                    <input type="number" placeholder="4" value={vehicleForm.seats} onChange={(e) => setVehicleForm(v => ({...v, seats: e.target.value}))} className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-primary outline-none" required />
                  </div>
                </div>
                
                <div className="pt-4 flex gap-3">
                  <button type="button" onClick={() => setShowVehicle(false)} className="tap-snappy flex-1 bg-background border border-border text-foreground font-bold rounded-xl py-3.5 hover:bg-border/50 transition-colors">
                    Cancel
                  </button>
                  <button type="submit" disabled={loading} className="tap-snappy flex-[2] bg-primary text-primary-foreground font-bold rounded-xl py-3.5 hover:opacity-90 flex items-center justify-center gap-2">
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Save Details"}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </motion.div>
  );
}
