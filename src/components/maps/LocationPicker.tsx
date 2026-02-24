"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css";
import "leaflet-defaulticon-compatibility";
import { Search, Loader2, MapPin } from "lucide-react";

interface LocationPickerProps {
  onLocationSelect: (location: { lat: number; lng: number; address: string }) => void;
  placeholder?: string;
  initialPosition?: [number, number];
}

interface NominatimResult {
  display_name: string;
  lat: string;
  lon: string;
}

// Sub-component: Updates map center when search result is selected
function FlyToPosition({ position }: { position: [number, number] | null }) {
  const map = useMap();
  useEffect(() => {
    if (position) {
      map.flyTo(position, 16, { duration: 1.2 });
    }
  }, [position, map]);
  return null;
}

// Sub-component: Handles map click events to drop pin
function MapClickHandler({
  onMapClick,
}: {
  onMapClick: (lat: number, lng: number) => void;
}) {
  useMapEvents({
    click(e) {
      onMapClick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

export default function LocationPicker({
  onLocationSelect,
  placeholder = "Search a location...",
  initialPosition = [33.7215, 73.0433], // COMSATS Islamabad default
}: LocationPickerProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<NominatimResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [markerPos, setMarkerPos] = useState<[number, number] | null>(null);
  const [flyTarget, setFlyTarget] = useState<[number, number] | null>(null);
  const [selectedAddress, setSelectedAddress] = useState("");
  const [showResults, setShowResults] = useState(false);

  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (resultsRef.current && !resultsRef.current.contains(e.target as Node)) {
        setShowResults(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Debounced search using free Nominatim API
  const handleSearchChange = useCallback((value: string) => {
    setSearchQuery(value);
    setShowResults(true);

    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);

    if (value.trim().length < 3) {
      setSearchResults([]);
      return;
    }

    searchTimeoutRef.current = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
            value
          )}&format=json&limit=5&countrycodes=pk&addressdetails=1`,
          {
            headers: {
              "Accept-Language": "en",
            },
          }
        );
        const data: NominatimResult[] = await res.json();
        setSearchResults(data);
      } catch {
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, 400);
  }, []);

  // When a Nominatim result is selected
  const handleSelectResult = (result: NominatimResult) => {
    const lat = parseFloat(result.lat);
    const lng = parseFloat(result.lon);

    setMarkerPos([lat, lng]);
    setFlyTarget([lat, lng]);
    setSelectedAddress(result.display_name);
    setSearchQuery(result.display_name);
    setShowResults(false);
    setSearchResults([]);

    onLocationSelect({
      lat,
      lng,
      address: result.display_name,
    });
  };

  // When user clicks directly on the map
  const handleMapClick = useCallback(
    async (lat: number, lng: number) => {
      setMarkerPos([lat, lng]);

      // Reverse-geocode to get address from coordinates (also free via Nominatim)
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`,
          {
            headers: { "Accept-Language": "en" },
          }
        );
        const data = await res.json();
        const addr = data.display_name || `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
        setSelectedAddress(addr);
        setSearchQuery(addr);
        onLocationSelect({ lat, lng, address: addr });
      } catch {
        const fallback = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
        setSelectedAddress(fallback);
        setSearchQuery(fallback);
        onLocationSelect({ lat, lng, address: fallback });
      }
    },
    [onLocationSelect]
  );

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="relative" ref={resultsRef}>
        <div className="relative flex items-center">
          <Search className="absolute left-4 w-4 h-4 text-muted-foreground pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            onFocus={() => searchResults.length > 0 && setShowResults(true)}
            placeholder={placeholder}
            className="w-full bg-background border border-border rounded-xl pl-11 pr-10 py-3.5 text-sm font-medium focus:ring-2 focus:ring-primary outline-none transition-all"
          />
          {searching && (
            <Loader2 className="absolute right-4 w-4 h-4 animate-spin text-muted-foreground" />
          )}
        </div>

        {/* Search Results Dropdown */}
        {showResults && searchResults.length > 0 && (
          <div className="absolute z-[1000] mt-2 w-full bg-surface border border-border rounded-2xl shadow-2xl overflow-hidden max-h-60 overflow-y-auto">
            {searchResults.map((result, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleSelectResult(result)}
                className="w-full text-left px-4 py-3 hover:bg-background transition-colors flex items-start gap-3 border-b border-border/30 last:border-0"
              >
                <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-primary" />
                <span className="text-sm font-medium text-foreground leading-snug line-clamp-2">
                  {result.display_name}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Map */}
      <div className="rounded-2xl overflow-hidden border border-border/50 shadow-sm" style={{ height: "280px" }}>
        <MapContainer
          center={initialPosition}
          zoom={13}
          scrollWheelZoom={true}
          style={{ height: "100%", width: "100%" }}
          className="z-0"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapClickHandler onMapClick={handleMapClick} />
          <FlyToPosition position={flyTarget} />
          {markerPos && <Marker position={markerPos} />}
        </MapContainer>
      </div>

      {/* Selected Location Display */}
      {selectedAddress && (
        <div className="flex items-start gap-2 px-3 py-2.5 bg-primary/5 border border-primary/10 rounded-xl">
          <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-primary" />
          <p className="text-xs font-semibold text-foreground leading-snug line-clamp-2">
            {selectedAddress}
          </p>
        </div>
      )}
    </div>
  );
}
