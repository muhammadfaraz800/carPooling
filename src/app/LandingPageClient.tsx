"use client";

import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, ShieldCheck, Map, CreditCard, Car, LayoutDashboard } from "lucide-react";

export default function LandingPageClient({ isAuthenticated = false }: { isAuthenticated?: boolean }) {
  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);

  return (
    <div className="bg-background min-h-screen text-foreground selection:bg-primary selection:text-primary-foreground overflow-hidden">
      
      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 mix-blend-difference text-white p-6 md:p-10 flex justify-between items-center animate-fade-in-up">
        <div className="text-2xl font-extrabold tracking-tighter flex items-center gap-2">
          <Car className="w-6 h-6" />
          UniRide<span className="text-success-foreground">.</span>
        </div>
        <div className="flex gap-4 items-center">
          {isAuthenticated ? (
            <Link href="/rides" className="bg-white text-black px-6 py-2.5 rounded-full font-bold text-sm hover:scale-105 transition-transform flex items-center gap-2">
              <LayoutDashboard className="w-4 h-4" /> Dashboard
            </Link>
          ) : (
            <>
              <Link href="/login" className="hidden md:block font-bold text-sm hover:opacity-70 transition-opacity">Log In</Link>
              <Link href="/register" className="bg-white text-black px-6 py-2.5 rounded-full font-bold text-sm hover:scale-105 transition-transform">
                Get Started
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-[90vh] md:min-h-screen flex flex-col items-center justify-center text-center px-4 pt-24 pb-12">
        <motion.div 
          style={{ y }}
          className="absolute inset-0 z-0 select-none pointer-events-none opacity-[0.03] flex items-center justify-center"
        >
          <h1 className="text-[20vw] font-black tracking-tighter w-full whitespace-nowrap">UNIRIDE</h1>
        </motion.div>

        <div className="relative z-10 max-w-4xl mx-auto flex flex-col items-center">
          <div className="animate-fade-in-up inline-flex items-center gap-2 px-4 py-2 rounded-full border border-border bg-surface mb-8 md:mb-12 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-success-foreground animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">University Exclusive</span>
          </div>

          <h1 className="animate-fade-in-up delay-100 text-6xl md:text-8xl lg:text-[110px] font-black tracking-tighter leading-[0.9] mb-8">
            Student<br />
            Commute.<br />
            <span className="text-muted-foreground/30">Redefined.</span>
          </h1>

          <p className="animate-fade-in-up delay-200 text-xl md:text-2xl text-muted-foreground font-medium max-w-2xl mb-12">
            The fastest, safest, and most affordable way to travel to campus. Match with peers, split the fuel, skip the wait.
          </p>

          <div className="animate-fade-in-up delay-300 flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            {isAuthenticated ? (
              <Link href="/rides" className="tap-snappy group bg-primary text-primary-foreground px-8 py-5 rounded-2xl font-bold text-lg flex items-center justify-center gap-3 hover:opacity-90 transition-opacity">
                Go to Dashboard
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            ) : (
              <Link href="/register" className="tap-snappy group bg-primary text-primary-foreground px-8 py-5 rounded-2xl font-bold text-lg flex items-center justify-center gap-3 hover:opacity-90 transition-opacity">
                Join the Network
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            )}
            <Link href="#how-it-works" className="tap-snappy bg-surface border-2 border-border text-foreground px-8 py-5 rounded-2xl font-bold text-lg flex items-center justify-center hover:bg-border/50 transition-colors">
              How it works
            </Link>
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section id="how-it-works" className="py-24 md:py-32 px-6 lg:px-12 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          
          {[
            {
              icon: ShieldCheck,
              title: "Verified Students Only",
              description: "Every user must verify their identity using an official university email address. No strangers, just peers."
            },
            {
              icon: Map,
              title: "Smart Route Matching",
              description: "Our algorithm finds drivers and passengers heading exactly the same way to minimize detours and save time."
            },
            {
              icon: CreditCard,
              title: "Fair Cost Splitting",
              description: "Fares are automatically calculated based on exact distance and live fuel prices. No haggling, ever."
            }
          ].map((feature, i) => (
            <div 
              key={i}
              className={`animate-fade-in-up bg-surface border border-border rounded-3xl p-8 hover:shadow-ambient transition-shadow delay-${i * 100}`}
            >
              <div className="w-14 h-14 bg-background rounded-2xl flex items-center justify-center mb-6 shadow-sm border border-border">
                <feature.icon className="w-7 h-7 text-primary" />
              </div>
              <h3 className="text-2xl font-bold tracking-tight mb-4">{feature.title}</h3>
              <p className="text-muted-foreground font-medium leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}

        </div>
      </section>

      {/* Footer CTA */}
      <section className="py-24 md:py-32 px-6 flex flex-col items-center text-center border-t border-border bg-surface">
        <h2 className="text-4xl md:text-6xl font-black tracking-tighter mb-8">Ready to ride?</h2>
        <Link 
          href={isAuthenticated ? "/rides" : "/register"} 
          className="tap-snappy bg-primary text-primary-foreground px-10 py-5 rounded-full font-bold text-lg hover:scale-105 transition-transform shadow-xl"
        >
          {isAuthenticated ? "Go to Dashboard" : "Create Free Account"}
        </Link>
      </section>

    </div>
  );
}
