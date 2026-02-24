"use client";

import dynamic from "next/dynamic";

const LocationPicker = dynamic(
  () => import("@/components/maps/LocationPicker"),
  {
    ssr: false,
    loading: () => (
      <div className="space-y-4">
        <div className="h-12 bg-background border border-border rounded-xl animate-pulse" />
        <div className="h-[280px] bg-background border border-border/50 rounded-2xl animate-pulse flex items-center justify-center">
          <p className="text-muted-foreground text-sm font-medium">Loading map...</p>
        </div>
      </div>
    ),
  }
);

export default LocationPicker;
