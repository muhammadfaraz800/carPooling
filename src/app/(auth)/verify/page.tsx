"use client";

import { useState, useRef, useEffect, useCallback, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { Loader2, ShieldCheck, RefreshCw } from "lucide-react";

function VerifyOTPContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";

  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown((c) => c - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  const handleChange = useCallback((index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);
    if (value && index < 5) inputRefs.current[index + 1]?.focus();
  }, [otp]);

  const handleKeyDown = useCallback((index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  }, [otp]);

  const handlePaste = useCallback((e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    const newOtp = [...otp];
    pasted.split("").forEach((char, i) => { newOtp[i] = char; });
    setOtp(newOtp);
    inputRefs.current[Math.min(pasted.length, 5)]?.focus();
  }, [otp]);

  const handleVerify = async () => {
    const token = otp.join("");
    if (token.length !== 6) {
      setError("Please enter the complete 6-digit code");
      return;
    }
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, token }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Verification failed");
        return;
      }

      setSuccess("Verified! Redirecting...");
      setTimeout(() => router.push("/login"), 1500);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0) return;
    try {
      const res = await fetch("/api/auth/verify", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok) {
        setResendCooldown(60);
        setSuccess("New code sent!");
        setOtp(["", "", "", "", "", ""]);
        setTimeout(() => setSuccess(""), 3000);
      } else {
        setError(data.error || "Failed to resend code");
      }
    } catch {
      setError("Failed to resend code");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="w-full bg-surface p-8 sm:p-10 rounded-2xl shadow-ambient text-center"
    >
      <div className="flex justify-center mb-6">
        <div className="w-16 h-16 bg-success/30 rounded-full flex items-center justify-center">
          <ShieldCheck className="w-8 h-8 text-success-foreground" />
        </div>
      </div>
      
      <h2 className="text-3xl font-bold tracking-tight text-foreground mb-2">Check your email</h2>
      <p className="text-muted-foreground text-sm mb-8">
        We sent a 6-digit code to <br />
        <span className="font-semibold text-foreground">{email.split("@")[0]?.toUpperCase()}</span>
        <span className="opacity-70">@{email.split("@")[1] || "domain.com"}</span>
      </p>

      {error && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-destructive-foreground text-sm font-medium mb-6">
          {error}
        </motion.div>
      )}
      {success && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-success-foreground text-sm font-medium mb-6">
          {success}
        </motion.div>
      )}

      {/* OTP Inputs */}
      <div className="flex justify-between gap-2 sm:gap-4 mb-8" onPaste={handlePaste}>
        {otp.map((digit, i) => (
          <input
            key={i}
            ref={(el) => { inputRefs.current[i] = el; }}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={digit}
            onChange={(e) => handleChange(i, e.target.value)}
            onKeyDown={(e) => handleKeyDown(i, e)}
            className="w-12 h-14 sm:w-14 sm:h-16 text-center text-2xl font-bold rounded-xl bg-background border border-border text-foreground focus:border-primary focus:ring-2 focus:ring-primary outline-none transition-all"
            aria-label={`Digit ${i + 1}`}
          />
        ))}
      </div>

      <button
        onClick={handleVerify}
        disabled={loading || otp.join("").length !== 6}
        className="tap-snappy w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground py-4 rounded-xl font-semibold text-[15px] hover:opacity-90 transition-opacity disabled:opacity-50 mb-6"
      >
        {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Verify Email"}
      </button>

      <div className="flex flex-col items-center gap-4 text-sm">
        <button
          onClick={handleResend}
          disabled={resendCooldown > 0}
          className={`flex items-center gap-2 font-semibold transition-colors ${resendCooldown > 0 ? "text-muted-foreground cursor-default" : "text-primary hover:opacity-80"}`}
        >
          <RefreshCw className={`w-4 h-4 ${resendCooldown > 0 ? "" : ""}`} />
          {resendCooldown > 0 ? `Resend code in ${resendCooldown}s` : "Resend code"}
        </button>
        
        <Link href="/register" className="text-muted-foreground hover:text-foreground transition-colors">
          Wrong email? Go back
        </Link>
      </div>
    </motion.div>
  );
}

export default function VerifyPage() {
  return (
    <Suspense fallback={<div className="w-full text-center p-10"><Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" /></div>}>
      <VerifyOTPContent />
    </Suspense>
  );
}
