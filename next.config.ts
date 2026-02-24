import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";
const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

// Safely extract hostname for dev origins
let devHost = "localhost";
try { devHost = new URL(appUrl).hostname; } catch (e) {}

const nextConfig: NextConfig = {
  ...(isDev ? { allowedDevOrigins: [devHost, "localhost"] } : {}),
};

export default nextConfig;
