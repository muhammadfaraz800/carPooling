"use client";

import { useState, useEffect } from "react";
import { useSession, signOut } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";
import { User, ShieldCheck, Car, Loader2, Save, X, Edit2, Bike, Palette, Calendar, Hash, Fuel, Users, Trash2, Plus, LogOut } from "lucide-react";

interface VehicleData {
  _id?: string;
  make: string; model: string; year: string | number; color: string;
  licensePlate: string; fuelType: string; type: string; seats: string | number; avgKmPerLiter?: string | number;
}

interface VehicleForm {
  make: string; model: string; year: string; color: string;
  licensePlate: string; fuelType: string; type: string; seats: string;
}

const emptyForm: VehicleForm = {
  make: "", model: "", year: "", color: "",
  licensePlate: "", fuelType: "petrol", type: "car", seats: "",
};

export default function ProfilePage() {
  const { data: session } = useSession();
  const [editing, setEditing] = useState(false);
  const [profileForm, setProfileForm] = useState({ name: "", phone: "", gender: "" });
  const [vehicleForm, setVehicleForm] = useState<VehicleForm>({ ...emptyForm });
  const [vehicles, setVehicles] = useState<VehicleData[]>([]);
  const [editingVehicleId, setEditingVehicleId] = useState<string | null>(null);
  const [showVehicle, setShowVehicle] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(false);

  useEffect(() => { fetchProfile(); }, []);

  const fetchProfile = async () => {
    try {
      const res = await fetch("/api/users");
      const data = await res.json();
      if (data.success) {
        setProfileForm({ name: data.data.user.name, phone: data.data.user.phone, gender: data.data.user.gender || "prefer_not_to_say" });
        if (data.data.vehicles && data.data.vehicles.length > 0) {
          setVehicles(data.data.vehicles);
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

  const openAddVehicle = () => {
    setEditingVehicleId(null);
    setVehicleForm({ ...emptyForm });
    setShowVehicle(true);
  };

  const openEditVehicle = (v: VehicleData) => {
    setEditingVehicleId(v._id || null);
    setVehicleForm({
      make: v.make, model: v.model, year: String(v.year), color: v.color,
      licensePlate: v.licensePlate, fuelType: v.fuelType, type: v.type, seats: String(v.seats),
    });
    setShowVehicle(true);
  };

  const handleVehicleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/users/vehicle", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...vehicleForm,
          year: parseInt(vehicleForm.year), seats: parseInt(vehicleForm.seats),
          ...(editingVehicleId ? { vehicleId: editingVehicleId } : {}),
        }),
      });
      const data = await res.json();
      if (data.success) {
        setMessage({ type: "success", text: editingVehicleId ? "Vehicle updated!" : "Vehicle registered! You are now a driver." });
        setShowVehicle(false);
        fetchProfile(); // Refresh vehicles list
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

  const handleDeleteVehicle = async (vehicleId: string) => {
    if (!confirm("Remove this vehicle? This cannot be undone.")) return;
    // Instantly remove from UI
    setVehicles(prev => prev.filter(v => v._id !== vehicleId));
    try {
      const res = await fetch(`/api/users/vehicle?id=${vehicleId}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        setMessage({ type: "success", text: "Vehicle removed." });
      } else {
        setMessage({ type: "error", text: data.error });
        fetchProfile(); // Revert on failure
      }
    } catch {
      setMessage({ type: "error", text: "Failed to delete vehicle." });
    } finally {
      setLoading(false);
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    }
  };

  const userRole = (session?.user as { role?: string })?.role || "passenger";
  const userInitials = profileForm.name ? profileForm.name.charAt(0).toUpperCase() : "?";

  return (
    <div className="animate-fade-in-up p-4 sm:p-6 md:p-8 max-w-4xl mx-auto w-full">
      
      <header className="mb-8 sm:mb-10">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight mb-2 sm:mb-3">Profile</h1>
        <p className="text-muted-foreground font-medium text-sm sm:text-base">Manage your personal information and vehicles.</p>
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        
        {/* Profile Card */}
        <div className="lg:col-span-5 bg-surface rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-ambient border border-border/40 relative overflow-hidden flex flex-col">
            
            <div className="relative z-10">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 mb-8 text-center sm:text-left">
                <div className="shrink-0 w-24 h-24 rounded-[32px] bg-primary text-primary-foreground flex items-center justify-center text-4xl font-extrabold shadow-lg">
                  {userInitials}
                </div>
                <div className="min-w-0 flex-1 flex flex-col items-center sm:items-start pt-1">
                  <h2 className="text-2xl sm:text-[26px] font-bold tracking-tight leading-tight mb-1">{profileForm.name || "Loading..."}</h2>
                  <p className="text-muted-foreground text-sm font-medium w-full truncate">{session?.user?.email}</p>
                  
                  <div className={`mt-3.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${userRole === "driver" ? "bg-primary text-primary-foreground" : "bg-background border border-border text-muted-foreground"}`}>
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
                  <div>
                    <label className="text-xs font-bold uppercase text-muted-foreground tracking-wider mb-2 block">Gender</label>
                    <select value={profileForm.gender} onChange={(e) => setProfileForm(p => ({...p, gender: e.target.value}))} className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-primary outline-none appearance-none" required>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="prefer_not_to_say">Other</option>
                    </select>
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
                  <div className="flex flex-col gap-3 lg:gap-4">
                    <div className="bg-background rounded-xl p-4 border border-border/50 flex items-center justify-between gap-4">
                      <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider shrink-0">Phone</p>
                      <p className="font-semibold text-foreground text-right truncate">{profileForm.phone || "Not set"}</p>
                    </div>
                    <div className="bg-background rounded-xl p-4 border border-border/50 flex items-center justify-between gap-4">
                      <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider shrink-0">Gender</p>
                      <p className="font-semibold text-foreground text-right capitalize truncate">{profileForm.gender === "prefer_not_to_say" ? "Other" : profileForm.gender || "Not set"}</p>
                    </div>
                  </div>
                  
                  <button onClick={() => setEditing(true)} className="tap-snappy w-full py-3.5 rounded-xl border-2 border-primary text-primary font-bold text-sm hover:bg-primary hover:text-primary-foreground transition-all flex items-center justify-center gap-2">
                    <Edit2 className="w-4 h-4" /> Edit Profile
                  </button>
                </div>
              )}
            </div>
        </div>

        {/* Vehicles Section */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold flex items-center gap-3">
              <div className="w-10 h-10 bg-surface rounded-xl flex items-center justify-center border border-border shadow-sm">
                <Car className="w-5 h-5 text-foreground" />
              </div>
              My Vehicles
            </h3>
            <button
              onClick={openAddVehicle}
              className="tap-snappy flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
            >
              <Plus className="w-3.5 h-3.5" /> Add Vehicle
            </button>
          </div>

          {vehicles.length > 0 ? (
            <div className="space-y-3">
              {vehicles.map((v) => (
                <div key={v._id} className="bg-surface rounded-2xl p-4 sm:p-5 shadow-ambient border border-border/40 hover:border-primary/20 transition-all">
                  {/* Header: Type icon + Name + Plate */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                        {v.type === 'bike' ? <Bike className="w-5 h-5" /> : <Car className="w-5 h-5" />}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-foreground text-sm truncate">{v.make} {v.model}</p>
                        <p className="text-xs font-mono font-bold text-primary tracking-wider">{String(v.licensePlate).toUpperCase()}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button onClick={() => openEditVehicle(v)} className="tap-snappy w-8 h-8 rounded-lg bg-background border border-border flex items-center justify-center hover:border-primary transition-colors">
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => v._id && handleDeleteVehicle(v._id)} className="tap-snappy w-8 h-8 rounded-lg bg-background border border-border flex items-center justify-center hover:border-destructive hover:text-destructive transition-colors">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Compact Meta Row */}
                  <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-muted-foreground">
                    <span className="inline-flex items-center gap-1 bg-background rounded-md px-2 py-1 border border-border/50">
                      <Palette className="w-3 h-3" /> <span className="capitalize">{v.color}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 bg-background rounded-md px-2 py-1 border border-border/50">
                      <Calendar className="w-3 h-3" /> {v.year}
                    </span>
                    <span className="inline-flex items-center gap-1 bg-background rounded-md px-2 py-1 border border-border/50">
                      <Fuel className="w-3 h-3" /> <span className="capitalize">{v.fuelType}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 bg-background rounded-md px-2 py-1 border border-border/50">
                      <Users className="w-3 h-3" /> {v.seats} seat{Number(v.seats) > 1 ? 's' : ''}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-surface rounded-2xl sm:rounded-3xl p-6 sm:p-10 shadow-ambient border border-border/40 text-center flex flex-col items-center justify-center">
              <div className="w-16 h-16 bg-background rounded-full flex items-center justify-center mb-6 shadow-sm border border-border">
                <Car className="w-8 h-8 text-muted-foreground" />
              </div>
              <h4 className="text-lg font-bold mb-2">Become a Driver</h4>
              <p className="text-muted-foreground text-sm max-w-sm mx-auto mb-8">
                Add your vehicle details to start offering rides and sharing your commute costs.
              </p>
              <button onClick={openAddVehicle} className="tap-snappy w-full sm:w-auto bg-primary text-primary-foreground px-8 py-3.5 rounded-xl font-bold text-sm hover:opacity-90">
                Register Vehicle
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Logout Action */}
      <div className="mt-8 flex justify-center">
        <button 
          onClick={async () => {
            await signOut({ redirect: false });
            window.location.href = "/login";
          }} 
          className="tap-snappy flex items-center justify-center gap-2 w-full sm:w-auto px-8 py-3.5 rounded-xl bg-destructive text-destructive-foreground font-bold text-sm hover:opacity-90 transition-all shadow-sm"
        >
          <LogOut className="w-4 h-4" />
          Log Out
        </button>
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
              
              <h3 className="text-2xl font-bold mb-8">{editingVehicleId ? "Update Vehicle" : "Register Vehicle"}</h3>
              
              <form onSubmit={handleVehicleSave} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold uppercase text-muted-foreground tracking-wider mb-2 block">Make</label>
                    <input placeholder="Toyota" value={vehicleForm.make} onChange={(e) => setVehicleForm(v => ({...v, make: e.target.value}))} className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-primary outline-none" required />
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase text-muted-foreground tracking-wider mb-2 block">Model</label>
                    <input placeholder="Corolla" value={vehicleForm.model} onChange={(e) => setVehicleForm(v => ({...v, model: e.target.value}))} className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-primary outline-none" required />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold uppercase text-muted-foreground tracking-wider mb-2 block">Vehicle Type</label>
                    <select 
                      value={vehicleForm.type} 
                      onChange={(e) => {
                        const newType = e.target.value;
                        setVehicleForm(v => ({...v, type: newType, seats: newType === 'bike' ? '2' : v.seats}));
                      }} 
                      className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-primary outline-none appearance-none" required
                    >
                      <option value="car">Car (Auto/Manual)</option>
                      <option value="bike">Motorcycle / Bike</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase text-muted-foreground tracking-wider mb-2 block">Total Seats</label>
                    <input 
                       type="number" 
                       min="1" 
                       max={vehicleForm.type === 'bike' ? "2" : "8"} 
                       placeholder={vehicleForm.type === 'bike' ? "2" : "4"} 
                       value={vehicleForm.type === 'bike' ? '2' : vehicleForm.seats} 
                       onChange={(e) => setVehicleForm(v => ({...v, seats: e.target.value}))} 
                       disabled={vehicleForm.type === 'bike'}
                       className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-primary outline-none disabled:opacity-50" 
                       required 
                    />
                    <p className="text-[10px] text-muted-foreground mt-1.5 font-medium">
                      {vehicleForm.type === 'bike' 
                        ? "Bikes: 2 seats (rider + 1 pillion)" 
                        : "Including the driver's seat"}
                    </p>
                  </div>
                </div>
                
                <div className="pt-4 flex flex-col sm:flex-row gap-3">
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

    </div>
  );
}
