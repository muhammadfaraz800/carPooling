"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Loader2, Eye, EyeOff } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [regNumber, setRegNumber] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const fullEmail = `${regNumber.toLowerCase().trim()}@isbstudent.comsats.edu.pk`;

      // 1. Safely pre-validate to get exact error messages instead of NextAuth's masked errors
      const preCheck = await fetch("/api/auth/pre-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: fullEmail, password }),
      });
      const checkData = await preCheck.json();

      if (!checkData.success) {
        if (checkData.error === "unverified") {
          router.push(`/verify?email=${encodeURIComponent(fullEmail)}`);
        } else {
          setError(checkData.error || "Invalid email or password");
        }
        setLoading(false);
        return;
      }

      // 2. If valid, natively trigger NextAuth session
      const result = await signIn("credentials", {
        email: fullEmail,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Invalid email or password");
      } else {
        router.push("/rides");
        router.refresh();
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in-up w-full max-w-sm mx-auto bg-surface p-8 sm:p-10 rounded-2xl shadow-ambient">
      <div className="mb-8">
        <h2 className="text-3xl font-bold tracking-tight text-foreground mb-2">Welcome back</h2>
        <p className="text-muted-foreground text-sm">Enter your details to log in.</p>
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

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Registration No.</label>
          <div className="flex flex-col bg-background border border-border rounded-xl focus-within:ring-2 focus-within:ring-primary focus-within:border-transparent transition-all overflow-hidden group">
            <input
              type="text"
              placeholder="FA23-BSC-001"
              value={regNumber}
              onChange={(e) => setRegNumber(formatRegNumber(e.target.value))}
              required
              maxLength={12}
              className="w-full bg-transparent px-4 py-3.5 text-foreground font-medium outline-none focus:outline-none"
            />
            <span className="text-muted-foreground text-xs bg-surface-dim px-4 py-2.5 border-t border-border flex items-center justify-center font-medium whitespace-nowrap group-focus-within:opacity-70 transition-opacity">
              @isbstudent.comsats.edu.pk
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Password</label>
            <Link href="#" className="text-xs font-semibold text-primary/70 hover:text-primary transition-colors">Forgot?</Link>
          </div>
          <div className="relative group">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full bg-background border border-border rounded-xl px-4 py-3.5 text-foreground font-medium focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
            />
            <button 
              type="button" 
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              tabIndex={-1}
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="tap-snappy w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground py-4 rounded-xl font-semibold text-[15px] hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Log In"}
          {!loading && <ArrowRight className="w-4 h-4" />}
        </button>
      </form>

      <div className="mt-8 text-center">
        <p className="text-sm text-muted-foreground">
          New to UniRide?{" "}
          <Link href="/register" className="font-semibold text-primary hover:underline underline-offset-4">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
