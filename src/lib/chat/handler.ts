import type { RateLimitStore } from "@/lib/rate-limit/types";
import { CHAT_LIMITS, chatRequestSchema } from "@/lib/schemas";
import { buildSystemInstruction } from "@/services/chat-knowledge";
import { checkChatLimits, recordChatTokens, type ChatLimitConfig } from "@/services/chat-limits";
import { CRISIS_REPLY, detectCrisis } from "./crisis";
import { ChatProviderError, type ChatChunk, type ChatProvider } from "./provider";
import { CHAT_SESSION_COOKIE, CHAT_SESSION_TTL_MS, createSessionToken, verifySessionToken } from "./session";

export interface ChatDeps {
  readonly store: RateLimitStore;
  readonly provider: ChatProvider | null;
  readonly config: ChatLimitConfig;
  readonly sessionSecret: string | null;
  /** True where per-instance memory counters are not acceptable (Vercel production). */
  readonly requireDistributedStore: boolean;
  readonly clientKey: string;
}

export type ChatErrorCode =
  | "chat_unconfigured"
  | "unsupported_media_type"
  | "forbidden"
  | "payload_too_large"
  | "invalid_request"
  | "too_fast"
  | "provider_busy"
  | "provider_unavailable"
  | "too_many_requests"
  | "session_limit"
  | "too_many_sessions"
  | "reply_in_progress"
  | "chat_paused";

const BASE_HEADERS = { "cache-control": "no-store", "x-content-type-options": "nosniff" } as const;
const FALLBACK_CONTACT = "For help now, see /free-help or call VA at 1-800-827-1000.";
const BLOCKED_REPLY = "I can't help with that one. For VA benefits questions, see [Free help](/free-help) or VA.gov.";
const HONEYPOT_REPLY = "Thanks. For anything specific, see [Free help](/free-help).";

function errorResponse(
  status: number,
  code: ChatErrorCode,
  message: string,
  { retryAfterSeconds, cookie }: { retryAfterSeconds?: number; cookie?: string } = {},
): Response {
  const headers = new Headers({ ...BASE_HEADERS, "content-type": "application/json" });
  if (retryAfterSeconds) headers.set("retry-after", String(retryAfterSeconds));
  if (cookie) headers.append("set-cookie", cookie);
  return new Response(JSON.stringify({ code, message, retryAfterSeconds: retryAfterSeconds ?? null }), { status, headers });
}

function textStreamResponse(body: ReadableStream<Uint8Array>, cookie?: string): Response {
  const headers = new Headers({ ...BASE_HEADERS, "content-type": "text/plain; charset=utf-8" });
  if (cookie) headers.append("set-cookie", cookie);
  return new Response(body, { status: 200, headers });
}

function readCookie(request: Request, name: string): string | undefined {
  for (const part of (request.headers.get("cookie") ?? "").split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return rest.join("=");
  }
  return undefined;
}

/** Same-origin only: Origin (or Referer) host must equal the host the request was sent to. */
function isSameOrigin(request: Request): boolean {
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? new URL(request.url).host;
  // Browsers may send an empty or literal "null" Origin; fall back to Referer in that case.
  const origin = request.headers.get("origin");
  const source = origin && origin !== "null" ? origin : request.headers.get("referer");
  if (!source) return false;
  try {
    return new URL(source).host === host;
  } catch {
    return false;
  }
}

const sessionCookie = (token: string) =>
  `${CHAT_SESSION_COOKIE}=${token}; Path=/api/chat; HttpOnly; Secure; SameSite=Strict; Max-Age=${CHAT_SESSION_TTL_MS / 1000}`;

/**
 * POST /api/chat. Guards run cheapest-first so abusive traffic is rejected before it touches
 * the rate-limit store, and the store is consulted before any paid provider call.
 */
export async function handleChat(request: Request, deps: ChatDeps): Promise<Response> {
  if (!deps.provider || !deps.sessionSecret || (deps.requireDistributedStore && deps.store.kind === "memory")) {
    return errorResponse(503, "chat_unconfigured", `The assistant is not available right now. ${FALLBACK_CONTACT}`);
  }
  if (!(request.headers.get("content-type") ?? "").toLowerCase().startsWith("application/json")) {
    return errorResponse(415, "unsupported_media_type", "Send JSON.");
  }
  if (!isSameOrigin(request) || !request.headers.get("user-agent")) {
    return errorResponse(403, "forbidden", "Request rejected.");
  }
  if (Number(request.headers.get("content-length") ?? 0) > CHAT_LIMITS.maxBodyBytes) {
    return errorResponse(413, "payload_too_large", "Message too long.");
  }

  const raw = await request.text();
  if (raw.length > CHAT_LIMITS.maxBodyBytes) return errorResponse(413, "payload_too_large", "Message too long.");

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return errorResponse(400, "invalid_request", "Invalid request.");
  }
  const parsed = chatRequestSchema.safeParse(body);
  if (!parsed.success) {
    return errorResponse(400, "invalid_request", parsed.error.issues[0]?.message ?? "Invalid request.");
  }
  const { messages, website, elapsedMs } = parsed.data;

  const encoder = new TextEncoder();
  if (website) {
    // Answer bots plausibly without spending a provider call or a rate-limit slot.
    return textStreamResponse(
      new ReadableStream({
        start(controller) {
          controller.enqueue(encoder.encode(HONEYPOT_REPLY));
          controller.close();
        },
      }),
    );
  }
  // Crisis language gets the crisis line immediately: no model call, no rate limit, no timing check.
  if (detectCrisis(messages[messages.length - 1]?.content ?? "")) {
    return textStreamResponse(
      new ReadableStream({
        start(controller) {
          controller.enqueue(encoder.encode(CRISIS_REPLY));
          controller.close();
        },
      }),
    );
  }
  if (messages.length === 1 && elapsedMs < CHAT_LIMITS.minFirstMessageDelayMs) {
    return errorResponse(429, "too_fast", "One moment, then send again.", { retryAfterSeconds: 2 });
  }

  const existingSession = verifySessionToken(readCookie(request, CHAT_SESSION_COOKIE), deps.sessionSecret);
  const minted = existingSession ? null : createSessionToken(deps.sessionSecret);
  const sessionId = existingSession ?? minted?.sid ?? "";
  const cookie = minted ? sessionCookie(minted.token) : undefined;

  const decision = await checkChatLimits({
    store: deps.store,
    config: deps.config,
    client: deps.clientKey,
    sessionId,
    isNewSession: minted !== null,
  });
  if (!decision.ok) {
    return errorResponse(decision.status, decision.code, decision.message, { retryAfterSeconds: decision.retryAfterSeconds, cookie });
  }

  const iterator = deps.provider.stream(messages, buildSystemInstruction(), request.signal)[Symbol.asyncIterator]();

  // Pull the first chunk before answering, so provider failures return a proper status, not a 200.
  let first: IteratorResult<ChatChunk>;
  try {
    first = await iterator.next();
  } catch (error) {
    await decision.release();
    const busy = error instanceof ChatProviderError && error.kind === "rate_limited";
    return errorResponse(
      503,
      busy ? "provider_busy" : "provider_unavailable",
      busy ? `The assistant is busy. Try again in a minute, or ${FALLBACK_CONTACT.toLowerCase()}` : `The assistant could not answer. ${FALLBACK_CONTACT}`,
      { retryAfterSeconds: busy ? 30 : undefined, cookie },
    );
  }

  let released = false;
  const finish = async () => {
    if (released) return;
    released = true;
    await decision.release();
  };

  /** "stop" ends the stream; "skip" means nothing was enqueued (usage-only chunk). */
  const emit = async (chunk: ChatChunk, controller: ReadableStreamDefaultController<Uint8Array>): Promise<"sent" | "skip" | "stop"> => {
    if (chunk.type === "usage") {
      await recordChatTokens(deps.store, chunk.totalTokens);
      return "skip";
    }
    if (chunk.type === "blocked") {
      controller.enqueue(encoder.encode(BLOCKED_REPLY));
      return "stop";
    }
    controller.enqueue(encoder.encode(chunk.text));
    return "sent";
  };

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      if (first.done || (await emit(first.value, controller)) === "stop") {
        await finish();
        controller.close();
      }
    },
    // A pull that enqueues nothing is never called again, so keep reading until something is sent or the stream ends.
    async pull(controller) {
      try {
        for (;;) {
          const next = await iterator.next();
          const outcome = next.done ? "stop" : await emit(next.value, controller);
          if (outcome === "sent") return;
          if (outcome === "stop") {
            await finish();
            controller.close();
            return;
          }
        }
      } catch {
        controller.enqueue(encoder.encode(`

The reply was cut off. ${FALLBACK_CONTACT}`));
        await finish();
        controller.close();
      }
    },
    async cancel() {
      await iterator.return?.();
      await finish();
    },
  });

  return textStreamResponse(stream, cookie);
}
