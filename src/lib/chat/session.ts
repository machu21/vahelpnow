import { createHmac, timingSafeEqual } from "node:crypto";

export const CHAT_SESSION_COOKIE = "vhn_chat";
export const CHAT_SESSION_TTL_MS = 24 * 60 * 60 * 1000;

interface SessionPayload {
  readonly sid: string;
  readonly iat: number;
}

const encode = (value: string) => Buffer.from(value).toString("base64url");
const sign = (body: string, secret: string) => createHmac("sha256", secret).update(body).digest("base64url");

/** Signed, opaque session id. Not encrypted: it carries nothing but a random id and an issue time. */
export function createSessionToken(secret: string, now = Date.now()): { token: string; sid: string } {
  const sid = crypto.randomUUID();
  const body = encode(JSON.stringify({ sid, iat: now } satisfies SessionPayload));
  return { token: `${body}.${sign(body, secret)}`, sid };
}

/** Returns the session id for a valid, unexpired token; null for anything else. */
export function verifySessionToken(token: string | undefined, secret: string, now = Date.now()): string | null {
  if (!token || token.length > 300) return null;
  const [body, signature] = token.split(".");
  if (!body || !signature) return null;

  const expected = Buffer.from(sign(body, secret));
  const provided = Buffer.from(signature);
  if (expected.length !== provided.length || !timingSafeEqual(expected, provided)) return null;

  try {
    const payload: unknown = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    if (
      typeof payload !== "object" ||
      payload === null ||
      !("sid" in payload) ||
      !("iat" in payload) ||
      typeof payload.sid !== "string" ||
      typeof payload.iat !== "number"
    ) {
      return null;
    }
    if (payload.iat > now + 60_000 || now - payload.iat > CHAT_SESSION_TTL_MS) return null;
    return payload.sid;
  } catch {
    return null;
  }
}

/** Production requires a real secret; local dev and tests fall back to a fixed one. */
export function chatSessionSecret(): string | null {
  const secret = process.env.CHAT_SESSION_SECRET;
  if (secret && secret.length >= 32) return secret;
  return process.env.VERCEL_ENV === "production" ? null : "vhn-local-chat-session-secret-not-for-production";
}
