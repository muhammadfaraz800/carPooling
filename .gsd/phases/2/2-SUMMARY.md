---
phase: 2
plan: 2
status: complete
---

# Summary: Free Map Engine & Nominatim Setup

## What Was Done

### Task 1: Install Map Stack
- Verified `leaflet`, `react-leaflet`, `leaflet-defaulticon-compatibility`, and `@types/leaflet` are in `package.json`

### Task 2: Build LocationPicker Map Widget
- Created `src/components/maps/LocationPicker.tsx` — Full map component with:
  - **Nominatim search**: Debounced text input queries `nominatim.openstreetmap.org/search` (100% free, no API key)
  - **Click-to-pin**: Users can tap the map to drop a marker at any location
  - **Reverse geocoding**: When a pin is dropped via click, it reverse-geocodes the coordinates back to an address
  - **FlyTo animation**: Smooth map panning when search results are selected
  - Pakistan-scoped results (`countrycodes=pk`)
- Created `src/components/maps/DynamicLocationPicker.tsx` — `next/dynamic` SSR bypass wrapper with `ssr: false` and loading skeleton
- Connected to existing `src/app/(dashboard)/offer/page.tsx` which already imports `DynamicLocationPicker`

### Bonus: Rides API
- Created `src/app/api/rides/route.ts` with:
  - **POST**: Create rides with Haversine distance calculation, cost engine, vehicle seat enforcement
  - **GET**: Query active rides with optional geospatial `$near` proximity search

## Verification
- `Select-String` confirmed `nominatim` appears in LocationPicker.tsx
- `npx tsc --noEmit` passes with zero errors
