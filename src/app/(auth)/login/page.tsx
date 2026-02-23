"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Loader2 } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [regNumber, setRegNumber] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const formatRegNumber = (val: string) => {
    if (val.endsWith("-") && (val.length === 5 || val.length === 9)) {
      return val.toUpperCase();
    }
    let cleaned = val.replace(/[^A-Za-z0-9]/g, "").toUpperCase();
    let mask = "";
    for (let i = 0; i < cleaned.length; i++) {
      if (i === 4 || i === 7) mask += "-";
      mask += cleaned[i];
    }
    return mask;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await signIn("credentials", {
        email: `${regNumber.toLowerCase().trim()}@isbstudent.comsats.edu.pk`,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError(result.error);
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
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="w-full max-w-sm mx-auto bg-surface p-8 sm:p-10 rounded-2xl shadow-ambient"
    >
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
          <div className="relative group">
            <input
              type="text"
              placeholder="FA23-BSC-001"
              value={regNumber}
              onChange={(e) => setRegNumber(formatRegNumber(e.target.value))}
              required
              maxLength={12}
              className="w-full bg-background border border-border rounded-xl px-4 py-3.5 pr-[210px] text-foreground font-medium focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground text-sm pointer-events-none transition-opacity group-focus-within:opacity-50">
              @isbstudent.comsats.edu.pk
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Password</label>
            <Link href="#" className="text-xs font-semibold text-primary/70 hover:text-primary transition-colors">Forgot?</Link>
          </div>
          <input
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full bg-background border border-border rounded-xl px-4 py-3.5 text-foreground font-medium focus:outline-none focus:ring-2 focus:ring-primary transition-all"
          />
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
    </motion.div>
  );
}
