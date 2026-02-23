"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";

export default function Loader({ fullScreen = false }: { fullScreen?: boolean }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const content = (
    <div className="flex flex-col items-center justify-center space-y-6">
      <div className="relative w-32 h-40 overflow-hidden perspective-1000">
        {/* Animated Road */}
        <div className="absolute inset-0 bg-surface-dim rounded-lg overflow-hidden transform rotate-x-60 scale-y-150">
          <motion.div
            className="absolute left-1/2 w-1 h-[200%] bg-white -translate-x-1/2"
            style={{ backgroundImage: "linear-gradient(to bottom, #FFFFFF 50%, transparent 50%)", backgroundSize: "100% 40px" }}
            animate={{ y: ["0%", "20%"] }}
            transition={{ repeat: Infinity, ease: "linear", duration: 0.3 }}
          />
        </div>

        {/* 3D Car Vector */}
        <motion.div
          className="absolute bottom-6 left-1/2 -translate-x-1/2 w-14 h-24 drop-shadow-2xl"
          animate={{ 
            y: [-2, 2, -2],
            rotateZ: [-1, 1, -1]
          }}
          transition={{ repeat: Infinity, duration: 0.4, ease: "easeInOut" }}
        >
          {/* Car Body */}
          <div className="w-full h-full bg-primary rounded-xl relative overflow-hidden ring-1 ring-white/20">
            {/* Windshield */}
            <div className="absolute top-6 left-1.5 right-1.5 h-6 bg-surface opacity-90 rounded-t-md" />
            {/* Rear window */}
            <div className="absolute bottom-4 left-2 right-2 h-3 bg-surface opacity-90 rounded-b-sm" />
            {/* Headlights */}
            <div className="absolute top-2 left-2 w-2 h-2 rounded-full bg-yellow-200 animate-pulse glow" />
            <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-yellow-200 animate-pulse glow" />
            {/* Taillights */}
            <div className="absolute bottom-1 left-2 w-2 h-1 bg-red-500 rounded-sm shadow-[0_0_8px_rgba(239,68,68,0.8)]" />
            <div className="absolute bottom-1 right-2 w-2 h-1 bg-red-500 rounded-sm shadow-[0_0_8px_rgba(239,68,68,0.8)]" />
          </div>
        </motion.div>
      </div>

      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
        className="text-sm font-semibold tracking-wide text-muted-foreground uppercase"
      >
        Matching Rides...
      </motion.div>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/90 backdrop-blur-sm">
        {content}
      </div>
    );
  }

  return content;
}
