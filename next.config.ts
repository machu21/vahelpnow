import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

const adsEnabled = /^ca-pub-\d{10,20}$/.test(process.env.NEXT_PUBLIC_ADSENSE_CLIENT ?? "");

/**
 * Content Security Policy.
 * - Without ads: strict allow-list. GA4 hosts per Google's tag CSP guide
 *   (developers.google.com/tag-platform/security/guides/csp, "GA without Ads features").
 * - With AdSense: Google publishes no fixed host list for ad serving (its ad-tag CSP guide says the
 *   domains change and recommends a broad policy), so scripts, frames, images and connections are
 *   allowed from any HTTPS origin. frame-ancestors, object-src, base-uri and form-action stay strict.
 * 'unsafe-inline' for scripts is required while pages are prerendered without per-request nonces.
 */
const csp = [
  "default-src 'self'",
  adsEnabled
    ? `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https:`
    : `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://www.googletagmanager.com`,
  "style-src 'self' 'unsafe-inline'",
  adsEnabled ? "img-src 'self' data: blob: https:" : "img-src 'self' data: blob: https://www.googletagmanager.com https://*.google-analytics.com",
  "font-src 'self'",
  adsEnabled
    ? `connect-src 'self' https:${isDev ? " ws:" : ""}`
    : `connect-src 'self' https://www.googletagmanager.com https://*.google-analytics.com https://*.google.com${isDev ? " ws:" : ""}`,
  adsEnabled ? "frame-src https:" : "frame-src 'none'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
];

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
