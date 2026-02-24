"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Loader2, User, Car, CheckCircle2, Eye, EyeOff } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    regNumber: "",
    phone: "",
    password: "",
    confirmPassword: "",
    role: "passenger" as "passenger" | "driver",
    gender: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const updateField = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const formatRegNumber = (val: string) => {
    let cleaned = val.replace(/[^A-Za-z0-9]/g, "").toUpperCase();
    let mask = "";
    for (let i = 0; i < cleaned.length; i++) {
      if (i === 4 || i === 7) mask += "-";
      mask += cleaned[i];
    }
    if (val.endsWith("-") && (cleaned.length === 4 || cleaned.length === 7)) {
      mask += "-";
    }
    return mask.slice(0, 12);
  };

  const getPasswordStrength = () => {
    const p = form.password;
    if (!p) return { level: 0, color: "bg-border" };
    let score = 0;
    if (p.length >= 8) score++;
    if (/[A-Z]/.test(p)) score++;
    if (/[0-9]/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;

    if (score <= 1) return { level: 25, color: "bg-destructive-foreground" };
    if (score === 2) return { level: 50, color: "bg-yellow-500" };
    if (score === 3) return { level: 75, color: "bg-success-foreground" };
    return { level: 100, color: "bg-success-foreground" };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (form.password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      const fullEmail = `${form.regNumber.toLowerCase().trim()}@isbstudent.comsats.edu.pk`;

      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: fullEmail,
          phone: form.phone,
          password: form.password,
          role: form.role,
          gender: form.gender, // Include gender in the payload
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Registration failed");
        return;
      }

      router.push(`/verify?email=${encodeURIComponent(fullEmail)}`);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const strength = getPasswordStrength();

  return (
    <div className="animate-fade-in-up w-full bg-surface p-8 sm:p-10 rounded-2xl shadow-ambient">
      <div className="mb-8">
        <h2 className="text-3xl font-bold tracking-tight text-foreground mb-2">Create account</h2>
        <p className="text-muted-foreground text-sm">Join the UniRide community today.</p>
      </div>

      {error && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="bg-destructive text-destructive-foreground p-4 rounded-lg mb-6 text-sm font-medium"
        >
          {error}
        </motion.div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        
        {/* Role Toggle */}
        <div className="flex bg-background p-1 rounded-xl mb-6 relative">
          <motion.div
            className="absolute inset-y-1 w-[calc(50%-4px)] bg-surface rounded-lg shadow-sm"
            animate={{ left: form.role === "passenger" ? "4px" : "calc(50%)" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          />
          <button
            type="button"
            onClick={() => updateField("role", "passenger")}
            className={`tap-snappy flex-1 relative z-10 flex items-center justify-center gap-2 py-3 text-sm font-semibold rounded-lg transition-colors ${form.role === "passenger" ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`}
          >
            <User className="w-4 h-4" /> Passenger
          </button>
          <button
            type="button"
            onClick={() => updateField("role", "driver")}
            className={`tap-snappy flex-1 relative z-10 flex items-center justify-center gap-2 py-3 text-sm font-semibold rounded-lg transition-colors ${form.role === "driver" ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`}
          >
            <Car className="w-4 h-4" /> Driver
          </button>
        </div>
        
        <p className="text-[11px] font-medium text-muted-foreground text-center -mt-3 mb-6 px-4 leading-relaxed">
          Don't worry, you can always switch roles or register a vehicle later from your dashboard.
        </p>

        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Full Name</label>
          <input
            type="text"
            placeholder="Muhammad Ahmad"
            value={form.name}
            onChange={(e) => updateField("name", e.target.value)}
            required
            className="w-full bg-background border border-border rounded-xl px-4 py-3.5 text-foreground font-medium focus:ring-2 focus:ring-primary transition-all outline-none"
          />
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Registration No.</label>
          <div className="flex flex-col bg-background border border-border rounded-xl focus-within:ring-2 focus-within:ring-primary focus-within:border-transparent transition-all overflow-hidden group">
            <input
              type="text"
              placeholder="FA23-BSC-001"
              value={form.regNumber}
              onChange={(e) => updateField("regNumber", formatRegNumber(e.target.value))}
              required
              maxLength={12}
              className="w-full bg-transparent px-4 py-3.5 text-foreground font-medium outline-none focus:outline-none"
            />
            <span className="text-muted-foreground text-xs bg-surface-dim px-4 py-2.5 border-t border-border flex items-center justify-center font-medium whitespace-nowrap group-focus-within:opacity-70 transition-opacity">
              @isbstudent.comsats.edu.pk
            </span>
          </div>
        </div>

        <div className="space-y-3">
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Gender</label>
          <div className="grid grid-cols-3 gap-3">
            {[
              { id: "male", label: "Male" },
              { id: "female", label: "Female" },
              { id: "prefer_not_to_say", label: "Other" },
            ].map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => updateField("gender", g.id)}
                className={`tap-snappy py-3 rounded-xl border-2 font-bold text-sm transition-all flex items-center justify-center ${
                  form.gender === g.id
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-background text-muted-foreground hover:border-primary/50"
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Phone Number</label>
          <input
            type="tel"
            placeholder="03001234567"
            value={form.phone}
            onChange={(e) => updateField("phone", e.target.value.replace(/\D/g, "").slice(0, 11))}
            required
            maxLength={11}
            className="w-full bg-background border border-border rounded-xl px-4 py-3.5 text-foreground font-medium focus:ring-2 focus:ring-primary transition-all outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Password</label>
            <div className="relative group">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => updateField("password", e.target.value)}
                required
                minLength={8}
                className="w-full bg-background border border-border rounded-xl px-4 py-3.5 text-foreground font-medium focus:ring-2 focus:ring-primary transition-all outline-none"
              />
              <button 
                type="button" 
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Confirm</label>
            <div className="relative group">
              <input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="••••••••"
                value={form.confirmPassword}
                onChange={(e) => updateField("confirmPassword", e.target.value)}
                required
                minLength={8}
                className="w-full bg-background border border-border rounded-xl px-4 py-3.5 text-foreground font-medium focus:ring-2 focus:ring-primary transition-all outline-none"
              />
              <button 
                type="button" 
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                tabIndex={-1}
              >
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        {form.password && (
            <div className="h-1.5 w-full bg-background rounded-full overflow-hidden flex">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${strength.level}%` }}
                className={`h-full ${strength.color}`}
                transition={{ duration: 0.3 }}
              />
            </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="tap-snappy w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground py-4 rounded-xl font-semibold text-[15px] hover:opacity-90 transition-opacity mt-4 disabled:opacity-50"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Create Account"}
          {!loading && <ArrowRight className="w-4 h-4" />}
        </button>
      </form>

      <div className="mt-8 text-center">
        <p className="text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-primary hover:underline underline-offset-4">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
