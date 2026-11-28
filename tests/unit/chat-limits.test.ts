import { describe, expect, it } from "vitest";
import { createMemoryStore } from "@/lib/rate-limit/memory";
import { chatLimitConfig, checkChatLimits, recordChatTokens, type ChatLimitConfig } from "@/services/chat-limits";

const NOW = new Date("2026-11-26T12:00:00Z");

function setup(overrides: Partial<Record<string, string>> = {}) {
  let time = NOW.getTime();
  const store = createMemoryStore({ now: () => time });
  const config: ChatLimitConfig = chatLimitConfig(overrides);
  const check = (input: { client?: string; sessionId?: string; isNewSession?: boolean } = {}) =>
    checkChatLimits({
      store,
      config,
      client: input.client ?? "client-a",
      sessionId: input.sessionId ?? "session-a",
      isNewSession: input.isNewSession ?? false,
      now: new Date(time),
    });
  const advance = (ms: number) => {
    time += ms;
  };
  return { store, config, check, advance };
}

async function allowAndRelease(check: ReturnType<typeof setup>["check"], input?: Parameters<ReturnType<typeof setup>["check"]>[0]) {
  const decision = await check(input);
  if (decision.ok) await decision.release();
  return decision;
}

describe("chatLimitConfig", () => {
  it("uses plan defaults and accepts positive integer overrides only", () => {
    expect(chatLimitConfig({}).burst.count).toBe(6);
    expect(chatLimitConfig({ CHAT_LIMIT_PER_MINUTE: "2" }).burst.count).toBe(2);
    expect(chatLimitConfig({ CHAT_LIMIT_PER_MINUTE: "-1" }).burst.count).toBe(6);
    expect(chatLimitConfig({ CHAT_LIMIT_PER_MINUTE: "lots" }).burst.count).toBe(6);
  });
});

describe("checkChatLimits", () => {
  it("allows normal use", async () => {
    const { check } = setup();
    const decision = await check();
    expect(decision.ok).toBe(true);
  });

  it("trips the per-client burst limit and recovers after the window", async () => {
    const { check, advance } = setup({ CHAT_LIMIT_PER_MINUTE: "3" });
    for (let i = 0; i < 3; i += 1) expect((await allowAndRelease(check, { sessionId: `s${i}` })).ok).toBe(true);
    const blocked = await check({ sessionId: "s9" });
    expect(blocked).toMatchObject({ ok: false, status: 429, code: "too_many_requests" });
    if (!blocked.ok) expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
    advance(61_000);
    expect((await check({ sessionId: "s9" })).ok).toBe(true);
  });

  it("applies the burst limit per client, not globally", async () => {
    const { check } = setup({ CHAT_LIMIT_PER_MINUTE: "1" });
    expect((await allowAndRelease(check, { client: "a" })).ok).toBe(true);
    expect((await check({ client: "a", sessionId: "x" })).ok).toBe(false);
    expect((await check({ client: "b", sessionId: "y" })).ok).toBe(true);
  });

  it("trips the hourly limit even when each minute stays under the burst limit", async () => {
    const { check, advance } = setup({ CHAT_LIMIT_PER_MINUTE: "100", CHAT_LIMIT_PER_HOUR: "4" });
    for (let i = 0; i < 4; i += 1) {
      expect((await allowAndRelease(check)).ok).toBe(true);
      advance(5 * 60_000);
    }
    expect(await check()).toMatchObject({ ok: false, code: "too_many_requests" });
  });

  it("caps messages per session", async () => {
    const { check } = setup({ CHAT_LIMIT_PER_MINUTE: "100", CHAT_LIMIT_PER_SESSION: "2" });
    await allowAndRelease(check);
    await allowAndRelease(check);
    expect(await check()).toMatchObject({ ok: false, code: "session_limit" });
    expect((await check({ sessionId: "fresh" })).ok).toBe(true);
  });

  it("limits how many new sessions one client can mint", async () => {
    const { check } = setup({ CHAT_LIMIT_PER_MINUTE: "100", CHAT_SESSIONS_PER_HOUR: "2" });
    await allowAndRelease(check, { sessionId: "n1", isNewSession: true });
    await allowAndRelease(check, { sessionId: "n2", isNewSession: true });
    expect(await check({ sessionId: "n3", isNewSession: true })).toMatchObject({ ok: false, code: "too_many_sessions" });
  });

  it("allows only one reply in flight per session", async () => {
    const { check } = setup({ CHAT_LIMIT_PER_MINUTE: "100" });
    const first = await check();
    expect(first.ok).toBe(true);
    expect(await check()).toMatchObject({ ok: false, code: "reply_in_progress" });
    if (first.ok) await first.release();
    expect((await check()).ok).toBe(true);
  });

  it("pauses chat for everyone once the daily message budget is spent", async () => {
    const { check } = setup({ CHAT_LIMIT_PER_MINUTE: "100", CHAT_DAILY_MESSAGE_BUDGET: "2" });
    await allowAndRelease(check, { client: "a", sessionId: "a" });
    await allowAndRelease(check, { client: "b", sessionId: "b" });
    const paused = await check({ client: "c", sessionId: "c" });
    expect(paused).toMatchObject({ ok: false, status: 503, code: "chat_paused" });
    if (!paused.ok) expect(paused.retryAfterSeconds).toBe(12 * 60 * 60);
  });

  it("pauses chat once the daily token budget is spent", async () => {
    const { check, store } = setup({ CHAT_DAILY_TOKEN_BUDGET: "1000" });
    await recordChatTokens(store, 999, NOW);
    expect((await allowAndRelease(check)).ok).toBe(true);
    await recordChatTokens(store, 5, NOW);
    expect(await check({ sessionId: "other" })).toMatchObject({ ok: false, code: "chat_paused" });
  });
});
