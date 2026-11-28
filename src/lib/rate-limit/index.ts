import "server-only";
import { createHash } from "node:crypto";
import { Redis } from "@upstash/redis";
import { createMemoryStore } from "./memory";
import type { RateLimitStore } from "./types";
import { createUpstashStore } from "./upstash";

export type { RateLimitResult, RateLimitStore } from "./types";

let store: RateLimitStore | undefined;

/** Upstash when configured (production on Vercel), otherwise process memory (local dev, tests). */
export function getRateLimitStore(): RateLimitStore {
  if (store) return store;
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  store = url && token ? createUpstashStore(new Redis({ url, token })) : createMemoryStore();
  return store;
}

/** True on a Vercel production deployment, where per-instance memory limits are not acceptable. */
export function requiresDistributedStore(): boolean {
  return process.env.VERCEL_ENV === "production";
}

/**
 * End-to-end tests run every submission from one IP. Playwright's web server sets
 * RATE_LIMIT_DISABLED=true for form actions. Never set it in a deployed environment.
 */
export function rateLimitDisabled(): boolean {
  return process.env.RATE_LIMIT_DISABLED === "true";
}

/**
 * Stable, non-reversible key for the requesting client. Raw IPs are never stored.
 * Vercel sets x-forwarded-for; its first hop is the client.
 */
export function clientKey(requestHeaders: Headers): string {
  const ip = requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() || requestHeaders.get("x-real-ip") || "unknown";
  // `||`, not `??`: a blank RATE_LIMIT_SALT= in an env file must fall back too.
  const salt = process.env.RATE_LIMIT_SALT || "vhn-local-salt";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
}
