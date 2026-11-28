import type { RateLimitResult, RateLimitStore } from "./types";

/**
 * Process-local store. Correct for local dev, tests and a single long-running server.
 * On serverless each instance has its own memory, so production uses the Upstash store.
 */
export function createMemoryStore({ now = () => Date.now() }: { now?: () => number } = {}): RateLimitStore {
  const windows = new Map<string, number[]>();
  const locks = new Map<string, { token: string; expiresAt: number }>();
  const counters = new Map<string, { value: number; expiresAt: number }>();

  const sweep = (time: number) => {
    if (windows.size + counters.size + locks.size < 5_000) return;
    for (const [key, hits] of windows) if (hits.every((stamp) => stamp <= time - 86_400_000)) windows.delete(key);
    for (const [key, counter] of counters) if (counter.expiresAt <= time) counters.delete(key);
    for (const [key, lock] of locks) if (lock.expiresAt <= time) locks.delete(key);
  };

  return {
    kind: "memory",

    async hit(key, limit, windowMs): Promise<RateLimitResult> {
      const time = now();
      sweep(time);
      const hits = (windows.get(key) ?? []).filter((stamp) => stamp > time - windowMs);
      if (hits.length >= limit) {
        windows.set(key, hits);
        const oldest = hits[0] ?? time;
        return { allowed: false, remaining: 0, retryAfterSeconds: Math.max(1, Math.ceil((oldest + windowMs - time) / 1000)) };
      }
      hits.push(time);
      windows.set(key, hits);
      return { allowed: true, remaining: limit - hits.length, retryAfterSeconds: 0 };
    },

    async acquireLock(key, ttlMs) {
      const time = now();
      const current = locks.get(key);
      if (current && current.expiresAt > time) return null;
      const token = crypto.randomUUID();
      locks.set(key, { token, expiresAt: time + ttlMs });
      return token;
    },

    async releaseLock(key, token) {
      if (locks.get(key)?.token === token) locks.delete(key);
    },

    async incrementBy(key, amount, ttlMs) {
      const time = now();
      const current = counters.get(key);
      const base = current && current.expiresAt > time ? current : { value: 0, expiresAt: time + ttlMs };
      base.value += amount;
      counters.set(key, base);
      return base.value;
    },

    async read(key) {
      const current = counters.get(key);
      return current && current.expiresAt > now() ? current.value : 0;
    },
  };
}
