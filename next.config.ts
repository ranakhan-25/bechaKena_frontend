import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Serve modern image formats; next/image resizes the user's photos
  // per device instead of shipping full-size JPGs (performance).
  images: { formats: ["image/avif", "image/webp"] },
  // Dev only: allow opening the dev server from a phone on the same
  // Wi-Fi via the PC's LAN IP (pnpm dev:host), including hot-reload
  // (HMR) requests. Patterns are hostnames; "*" = one label.
  // No effect on production builds.
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "172.*.*.*"],
};

export default nextConfig;
