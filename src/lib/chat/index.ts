import "server-only";
import { createGeminiProvider } from "./gemini";
import { createMockProvider } from "./mock";
import type { ChatProvider } from "./provider";

let provider: ChatProvider | null | undefined;

/** CHAT_PROVIDER=mock for local dev and tests; otherwise Gemini when GEMINI_API_KEY is set; otherwise null (chat off). */
export function getChatProvider(): ChatProvider | null {
  if (provider !== undefined) return provider;
  if (process.env.CHAT_PROVIDER === "mock") provider = createMockProvider();
  else if (process.env.GEMINI_API_KEY) provider = createGeminiProvider(process.env.GEMINI_API_KEY);
  else provider = null;
  return provider;
}
