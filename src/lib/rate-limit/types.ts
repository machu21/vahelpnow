export interface RateLimitResult {
  readonly allowed: boolean;
  readonly remaining: number;
  readonly retryAfterSeconds: number;
}

/**
 * Storage behind every rate limit. Implementations must be atomic per call so that
 * concurrent serverless instances cannot both slip under a limit.
 */
export interface RateLimitStore {
  readonly kind: "memory" | "upstash";
  /** Sliding-window counter. Records the hit only when it is allowed. */
  hit(key: string, limit: number, windowMs: number): Promise<RateLimitResult>;
  /** Returns a lock token, or null when the key is already locked. */
  acquireLock(key: string, ttlMs: number): Promise<string | null>;
  /** Releases the lock only if `token` still owns it. */
  releaseLock(key: string, token: string): Promise<void>;
  /** Adds `amount` to a counter that expires `ttlMs` after creation; returns the new total. */
  incrementBy(key: string, amount: number, ttlMs: number): Promise<number>;
  /** Current counter value, 0 when missing. */
  read(key: string): Promise<number>;
}
