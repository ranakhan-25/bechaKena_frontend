import type { NextConfig } from "next";

/**
 * Uploaded images are served by the backend (e.g.
 * http://localhost:5000/uploads/...) — next/image refuses hosts
 * not listed here, which crashed pages showing uploaded business/
 * profile photos. Allow the API origin from NEXT_PUBLIC_API_URL
 * plus the local dev backend hosts, /uploads/** only. Google
 * sign-in profile photos come from lh3.googleusercontent.com and
 * appear in the navbar profile, profile page/card and the admin
 * users list — allow that exact host too (no wildcard), or those
 * pages crash with "hostname is not configured" for Google users.
 */
function uploadRemotePatterns() {
  const patterns: {
    protocol: "http" | "https";
    hostname: string;
    port?: string;
    pathname: string;
  }[] = [
    { protocol: "http", hostname: "localhost", port: "5000", pathname: "/uploads/**" },
    { protocol: "http", hostname: "127.0.0.1", port: "5000", pathname: "/uploads/**" },
  ];
  try {
    const apiUrl = new URL(process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1");
    const protocol = apiUrl.protocol === "https:" ? "https" : "http";
    if (
      !patterns.some(
        (pattern) =>
          pattern.protocol === protocol &&
          pattern.hostname === apiUrl.hostname &&
          (pattern.port ?? "") === apiUrl.port,
      )
    ) {
      patterns.push({
        protocol,
        hostname: apiUrl.hostname,
        ...(apiUrl.port ? { port: apiUrl.port } : {}),
        pathname: "/uploads/**",
      });
    }
  } catch {
    // Invalid NEXT_PUBLIC_API_URL: local patterns above still apply;
    // env validation reports the bad value at startup.
  }
  return patterns;
}

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Serve modern image formats; next/image resizes the user's photos
  // per device instead of shipping full-size JPGs (performance).
  images: {
    formats: ["image/avif", "image/webp"],
    // Admin-uploaded images are served by the backend on
    // http://localhost:5000/uploads/... in development. Next's image
    // optimizer refuses hostnames resolving to a private IP
    // ("hostname resolved to private IP"), so EVERY admin-changed
    // image (logo, hero, slider, banners, footer, business/product
    // photos) rendered broken while built-in public images worked.
    // Allow local IPs outside production (or when explicitly opted
    // in for a same-host production backend); production with a
    // public backend/CDN URL keeps the SSRF protection.
    dangerouslyAllowLocalIP:
      process.env.NODE_ENV !== "production" ||
      process.env.NEXT_IMAGE_ALLOW_LOCAL_IP === "true",
    // Admin may paste an SVG image link in any Settings image field;
    // the optimizer otherwise rejects it ("image type is not
    // allowed") and the section shows a broken image. Serve SVG
    // sandboxed (no scripts) as Next.js recommends.
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    remotePatterns: [
      ...uploadRemotePatterns(),
      { protocol: "https", hostname: "lh3.googleusercontent.com", pathname: "/**" },
      // Admin Settings CMS images may be pasted URLs (admin-only
      // input, validated server-side as http/https) — allow them
      // so a saved hero/slider/category image never crashes landing.
      { protocol: "https", hostname: "**", pathname: "/**" },
      { protocol: "http", hostname: "**", pathname: "/**" },
    ],
  },
  // Dev only: allow opening the dev server from a phone on the same
  // Wi-Fi via the PC's LAN IP (pnpm dev:host), including hot-reload
  // (HMR) requests. Patterns are hostnames; "*" = one label.
  // No effect on production builds.
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "172.*.*.*"],
};

export default nextConfig;
