import { Redis } from "@upstash/redis";
import type { RateLimitResult, RateLimitStore } from "./types";

const PREFIX = "vhn:rl:";

/** Sliding window over a sorted set. Atomic: trim, count, conditionally add, all in one script. */
const SLIDING_WINDOW = `
local key = KEYS[1]
local now = tonumber(ARGV[1])
local window = tonumber(ARGV[2])
local limit = tonumber(ARGV[3])
redis.call('ZREMRANGEBYSCORE', key, 0, now - window)
local count = redis.call('ZCARD', key)
if count < limit then
  redis.call('ZADD', key, now, ARGV[4])
  redis.call('PEXPIRE', key, window)
  return {1, limit - count - 1, 0}
end
local oldest = redis.call('ZRANGE', key, 0, 0, 'WITHSCORES')
return {0, 0, window - (now - tonumber(oldest[2]))}
`;

const RELEASE_LOCK = `
if redis.call('GET', KEYS[1]) == ARGV[1] then return redis.call('DEL', KEYS[1]) end
return 0
`;

const INCREMENT_WITH_TTL = `
local value = redis.call('INCRBY', KEYS[1], ARGV[1])
if redis.call('PTTL', KEYS[1]) < 0 then redis.call('PEXPIRE', KEYS[1], ARGV[2]) end
return value
`;

export function createUpstashStore(redis: Redis): RateLimitStore {
  return {
    kind: "upstash",

    async hit(key, limit, windowMs): Promise<RateLimitResult> {
      const [allowed, remaining, retryMs] = await redis.eval<[number, number, number, string], [number, number, number]>(
        SLIDING_WINDOW,
        [PREFIX + key],
        [Date.now(), windowMs, limit, crypto.randomUUID()],
      );
      return {
        allowed: allowed === 1,
        remaining,
        retryAfterSeconds: allowed === 1 ? 0 : Math.max(1, Math.ceil(retryMs / 1000)),
      };
    },

    async acquireLock(key, ttlMs) {
      const token = crypto.randomUUID();
      const result = await redis.set(PREFIX + key, token, { nx: true, px: ttlMs });
      return result === "OK" ? token : null;
    },

    async releaseLock(key, token) {
      await redis.eval<[string], number>(RELEASE_LOCK, [PREFIX + key], [token]);
    },

    async incrementBy(key, amount, ttlMs) {
      return redis.eval<[number, number], number>(INCREMENT_WITH_TTL, [PREFIX + key], [amount, ttlMs]);
    },

    async read(key) {
      const value = await redis.get<number | string>(PREFIX + key);
      return value === null ? 0 : Number(value);
    },
  };
}
