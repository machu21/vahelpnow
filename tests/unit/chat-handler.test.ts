import { describe, expect, it, vi } from "vitest";
import { handleChat, type ChatDeps } from "@/lib/chat/handler";
import { ChatProviderError, type ChatChunk, type ChatProvider } from "@/lib/chat/provider";
import { createMemoryStore } from "@/lib/rate-limit/memory";
import { chatLimitConfig } from "@/services/chat-limits";

const ORIGIN = "http://localhost:3000";

function provider(chunks: readonly ChatChunk[] = [{ type: "text", text: "Hello " }, { type: "text", text: "there." }, { type: "usage", totalTokens: 50 }]) {
  const calls: number[] = [];
  const instance: ChatProvider = {
    name: "test",
    async *stream() {
      calls.push(Date.now());
      for (const chunk of chunks) yield chunk;
    },
  };
  return { instance, calls };
}

function failingProvider(kind: "rate_limited" | "unavailable"): ChatProvider {
  return {
    name: "failing",
    async *stream() {
      throw new ChatProviderError(kind, "boom");
    },
  };
}

function deps(overrides: Partial<ChatDeps> = {}): ChatDeps {
  return {
    store: createMemoryStore(),
    provider: provider().instance,
    config: chatLimitConfig({}),
    sessionSecret: "s".repeat(40),
    requireDistributedStore: false,
    clientKey: "client-1",
    ...overrides,
  };
}

function request(body: unknown, headers: Record<string, string> = {}) {
  return new Request(`${ORIGIN}/api/chat`, {
    method: "POST",
    headers: { "content-type": "application/json", origin: ORIGIN, host: "localhost:3000", "user-agent": "vitest", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

const valid = { messages: [{ role: "user", content: "How much is an executive assistant?" }], elapsedMs: 4000 };

describe("handleChat", () => {
  it("streams a reply, sets a session cookie and records token usage", async () => {
    const store = createMemoryStore();
    const response = await handleChat(request(valid), deps({ store }));
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("text/plain");
    expect(response.headers.get("set-cookie")).toMatch(/^vhn_chat=.+HttpOnly; Secure; SameSite=Strict/);
    expect(await response.text()).toBe("Hello there.");
    expect(await store.read(`chat:budget:tokens:${new Date().toISOString().slice(0, 10)}`)).toBe(50);
  });

  it("reuses a valid session cookie instead of minting a new one", async () => {
    const shared = deps();
    const first = await handleChat(request(valid), shared);
    await first.text();
    const cookie = first.headers.get("set-cookie")?.split(";")[0] ?? "";
    const second = await handleChat(request(valid, { cookie }), shared);
    await second.text();
    expect(second.status).toBe(200);
    expect(second.headers.get("set-cookie")).toBeNull();
  });

  it.each([
    ["a different origin", { origin: "https://evil.example" }],
    ["no origin or referer", { origin: "" }],
    ["no user agent", { "user-agent": "" }],
  ])("rejects %s with 403", async (_label, headers) => {
    const response = await handleChat(request(valid, headers), deps());
    expect(response.status).toBe(403);
  });

  it("accepts a same-origin referer when Origin is absent", async () => {
    const response = await handleChat(request(valid, { origin: "", referer: `${ORIGIN}/pricing` }), deps());
    expect(response.status).toBe(200);
  });

  it("rejects non-JSON, oversized and malformed bodies", async () => {
    expect((await handleChat(request(valid, { "content-type": "text/plain" }), deps())).status).toBe(415);
    expect((await handleChat(request(JSON.stringify({ ...valid, pad: "x".repeat(40_000) })), deps())).status).toBe(413);
    expect((await handleChat(request("{not json"), deps())).status).toBe(400);
    expect((await handleChat(request({ messages: [] , elapsedMs: 1 }), deps())).status).toBe(400);
  });

  it("answers the honeypot without calling the provider or using a rate-limit slot", async () => {
    const { instance, calls } = provider();
    const store = createMemoryStore();
    const response = await handleChat(request({ ...valid, website: "http://spam" }), deps({ provider: instance, store }));
    expect(response.status).toBe(200);
    expect(await response.text()).toContain("Free help");
    expect(calls).toHaveLength(0);
    expect((await store.hit("chat:burst:client-1", 6, 60_000)).remaining).toBe(5);
  });

  it("answers crisis language with the crisis line, without the provider or rate limits", async () => {
    const { instance, calls } = provider();
    const store = createMemoryStore();
    const shared = deps({ provider: instance, store, config: chatLimitConfig({ CHAT_LIMIT_PER_MINUTE: "1" }) });
    for (let i = 0; i < 3; i += 1) {
      const response = await handleChat(request({ messages: [{ role: "user", content: "I want to end my life" }], elapsedMs: 0 }), shared);
      expect(response.status).toBe(200);
      expect(await response.text()).toContain("Dial 988 then press 1");
    }
    expect(calls).toHaveLength(0);
  });

  it("rejects a first message sent faster than a person could type it", async () => {
    const response = await handleChat(request({ ...valid, elapsedMs: 200 }), deps());
    expect(response.status).toBe(429);
    expect((await response.json()).code).toBe("too_fast");
  });

  it("returns 429 with Retry-After once the burst limit is hit", async () => {
    const shared = deps({ config: chatLimitConfig({ CHAT_LIMIT_PER_MINUTE: "2" }) });
    for (let i = 0; i < 2; i += 1) await (await handleChat(request(valid), shared)).text();
    const limited = await handleChat(request(valid), shared);
    expect(limited.status).toBe(429);
    expect(Number(limited.headers.get("retry-after"))).toBeGreaterThan(0);
    expect(await limited.json()).toMatchObject({ code: "too_many_requests" });
  });

  it("returns 503 chat_paused when the daily budget is spent, without calling the provider", async () => {
    const { instance, calls } = provider();
    const shared = deps({ provider: instance, config: chatLimitConfig({ CHAT_DAILY_MESSAGE_BUDGET: "1" }) });
    await (await handleChat(request(valid), shared)).text();
    const paused = await handleChat(request(valid, { "user-agent": "other" }), { ...shared, clientKey: "client-2" });
    expect(paused.status).toBe(503);
    expect((await paused.json()).code).toBe("chat_paused");
    expect(calls).toHaveLength(1);
  });

  it("refuses to run in production with only per-instance memory counters", async () => {
    const response = await handleChat(request(valid), deps({ requireDistributedStore: true }));
    expect(response.status).toBe(503);
    expect((await response.json()).code).toBe("chat_unconfigured");
  });

  it("is off when no provider or session secret is configured", async () => {
    expect((await handleChat(request(valid), deps({ provider: null }))).status).toBe(503);
    expect((await handleChat(request(valid), deps({ sessionSecret: null }))).status).toBe(503);
  });

  it("maps provider failures to a safe 503 and releases the session lock", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const store = createMemoryStore();
    const busy = await handleChat(request(valid), deps({ store, provider: failingProvider("rate_limited") }));
    expect(busy.status).toBe(503);
    const body = await busy.json();
    expect(body.code).toBe("provider_busy");
    expect(JSON.stringify(body)).not.toContain("boom");
    const down = await handleChat(request(valid), deps({ store, provider: failingProvider("unavailable") }));
    expect((await down.json()).code).toBe("provider_unavailable");
  });

  it("replaces a safety-blocked reply with a fixed message", async () => {
    const { instance } = provider([{ type: "text", text: "partial " }, { type: "blocked" }, { type: "text", text: "never sent" }]);
    const response = await handleChat(request(valid), deps({ provider: instance }));
    const text = await response.text();
    expect(text).toContain("I can't help with that one.");
    expect(text).not.toContain("never sent");
  });
});
