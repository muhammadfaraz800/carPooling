"use client";

import { motion } from "framer-motion";
import { Search, MapPin, Clock, Users } from "lucide-react";

export default function RidesPage() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="p-6 md:p-12 max-w-5xl mx-auto"
    >
      <header className="mb-10">
        <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tight mb-3">Find a Ride</h1>
        <p className="text-muted-foreground font-medium text-lg">
          Search for student-driven rides heading your way.
        </p>
      </header>

      {/* Minimal Search Bar */}
      <div className="bg-surface p-4 rounded-2xl shadow-ambient mb-12 flex flex-col md:flex-row gap-4 items-center border border-border/50 relative z-20">
        <div className="flex-1 w-full flex items-center gap-3 px-4 py-3 bg-background rounded-xl border border-border">
          <MapPin className="w-5 h-5 text-muted-foreground" />
          <input 
            type="text" 
            placeholder="Where to?" 
            className="bg-transparent w-full text-foreground font-semibold placeholder:text-muted-foreground outline-none"
          />
        </div>
        
        <div className="hidden md:flex flex-1 w-full items-center gap-3 px-4 py-3 bg-background rounded-xl border border-border">
          <Clock className="w-5 h-5 text-muted-foreground" />
          <input 
            type="time" 
            className="bg-transparent w-full text-foreground font-semibold placeholder:text-muted-foreground outline-none"
          />
        </div>

        <button className="tap-snappy w-full md:w-auto h-full px-8 py-3.5 bg-primary text-primary-foreground rounded-xl font-bold flex items-center justify-center gap-2 hover:opacity-90">
          <Search className="w-5 h-5" />
          Search
        </button>
      </div>

      {/* Results Placeholder */}
      <div className="flex flex-col items-center justify-center text-center py-20 px-4 mt-8 bg-surface rounded-3xl border border-border/40">
        <div className="w-20 h-20 bg-background rounded-full flex items-center justify-center mb-6 shadow-sm">
          <span className="text-4xl">🚗</span>
        </div>
        <h2 className="text-2xl font-bold tracking-tight mb-3">Coming Soon</h2>
        <p className="text-muted-foreground max-w-sm mb-8 font-medium">
          Ride posting, geospatial search, and intelligent matching will be fully unlocked in the upcoming Phase 2.
        </p>
        
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground bg-background px-4 py-2 rounded-full border border-border">
          <Users className="w-4 h-4" /> Wait for Phase 2
        </div>
      </div>
    </motion.div>
  );
}
