import type { RateLimitStore } from "@/lib/rate-limit/types";

interface Window {
  readonly count: number;
  readonly windowMs: number;
}

export interface ChatLimitConfig {
  readonly burst: Window;
  readonly hourly: Window;
  readonly daily: Window;
  readonly sessionMessages: Window;
  readonly sessionMints: Window;
  readonly dailyMessageBudget: number;
  readonly dailyTokenBudget: number;
  readonly lockTtlMs: number;
}

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const intFromEnv = (value: string | undefined, fallback: number) => {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

/** Defaults from the approved plan; every threshold can be tuned by env without a deploy of code. */
export function chatLimitConfig(env: Readonly<Record<string, string | undefined>> = process.env): ChatLimitConfig {
  return {
    burst: { count: intFromEnv(env.CHAT_LIMIT_PER_MINUTE, 6), windowMs: MINUTE },
    hourly: { count: intFromEnv(env.CHAT_LIMIT_PER_HOUR, 40), windowMs: HOUR },
    daily: { count: intFromEnv(env.CHAT_LIMIT_PER_DAY, 120), windowMs: DAY },
    sessionMessages: { count: intFromEnv(env.CHAT_LIMIT_PER_SESSION, 30), windowMs: DAY },
    sessionMints: { count: intFromEnv(env.CHAT_SESSIONS_PER_HOUR, 5), windowMs: HOUR },
    dailyMessageBudget: intFromEnv(env.CHAT_DAILY_MESSAGE_BUDGET, 1500),
    dailyTokenBudget: intFromEnv(env.CHAT_DAILY_TOKEN_BUDGET, 1_500_000),
    lockTtlMs: 30_000,
  };
}

export type ChatLimitCode = "too_many_requests" | "session_limit" | "too_many_sessions" | "reply_in_progress" | "chat_paused";

export type ChatLimitDecision =
  | { readonly ok: true; readonly release: () => Promise<void> }
  | { readonly ok: false; readonly status: 429 | 503; readonly code: ChatLimitCode; readonly retryAfterSeconds: number; readonly message: string };

interface CheckInput {
  readonly store: RateLimitStore;
  readonly config: ChatLimitConfig;
  /** Hashed client identifier (see clientKey). */
  readonly client: string;
  readonly sessionId: string;
  readonly isNewSession: boolean;
  readonly now?: Date;
}

const dayKey = (now: Date) => now.toISOString().slice(0, 10);
const secondsUntilUtcMidnight = (now: Date) =>
  Math.max(60, Math.ceil((Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1) - now.getTime()) / 1000));

const denied = (status: 429 | 503, code: ChatLimitCode, retryAfterSeconds: number, message: string): ChatLimitDecision => ({
  ok: false,
  status,
  code,
  retryAfterSeconds,
  message,
});

/**
 * Applies the layered limits in order: global budget, session minting, per-client burst / hourly / daily,
 * per-session cap, then a one-reply-at-a-time lock. Hits already recorded by earlier layers are kept
 * when a later layer refuses; sustained abuse should cost the abuser.
 */
export async function checkChatLimits({ store, config, client, sessionId, isNewSession, now = new Date() }: CheckInput): Promise<ChatLimitDecision> {
  const day = dayKey(now);
  const [messagesToday, tokensToday] = await Promise.all([store.read(`chat:budget:messages:${day}`), store.read(`chat:budget:tokens:${day}`)]);
  if (messagesToday >= config.dailyMessageBudget || tokensToday >= config.dailyTokenBudget) {
    return denied(503, "chat_paused", secondsUntilUtcMidnight(now), "The assistant is resting for today. Our guides, VA.gov and free accredited help are still available.");
  }

  if (isNewSession) {
    const mint = await store.hit(`chat:mint:${client}`, config.sessionMints.count, config.sessionMints.windowMs);
    if (!mint.allowed) return denied(429, "too_many_sessions", mint.retryAfterSeconds, "Too many new conversations from your connection. Try again later.");
  }

  for (const [name, window] of [
    ["burst", config.burst],
    ["hour", config.hourly],
    ["day", config.daily],
  ] as const) {
    const result = await store.hit(`chat:${name}:${client}`, window.count, window.windowMs);
    if (!result.allowed) return denied(429, "too_many_requests", result.retryAfterSeconds, "You are sending messages faster than we can answer.");
  }

  const session = await store.hit(`chat:session:${sessionId}`, config.sessionMessages.count, config.sessionMessages.windowMs);
  if (!session.allowed) {
    return denied(429, "session_limit", session.retryAfterSeconds, "This conversation has reached its limit. For more help, see Free help or VA.gov.");
  }

  const lockKey = `chat:lock:${sessionId}`;
  const token = await store.acquireLock(lockKey, config.lockTtlMs);
  if (!token) return denied(429, "reply_in_progress", 2, "Wait for the current reply to finish.");

  await store.incrementBy(`chat:budget:messages:${day}`, 1, DAY + 2 * HOUR);
  return { ok: true, release: () => store.releaseLock(lockKey, token) };
}

/** Adds a reply's token usage to today's global budget. */
export async function recordChatTokens(store: RateLimitStore, tokens: number, now = new Date()): Promise<void> {
  if (tokens > 0) await store.incrementBy(`chat:budget:tokens:${dayKey(now)}`, Math.ceil(tokens), DAY + 2 * HOUR);
}
