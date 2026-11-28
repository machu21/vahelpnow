import { getChatProvider } from "@/lib/chat";
import { handleChat } from "@/lib/chat/handler";
import { chatSessionSecret } from "@/lib/chat/session";
import { clientKey, getRateLimitStore, requiresDistributedStore } from "@/lib/rate-limit";
import { chatLimitConfig } from "@/services/chat-limits";

/** Website assistant. All guards and limits live in handleChat; this file only wires dependencies. */
export async function POST(request: Request) {
  return handleChat(request, {
    store: getRateLimitStore(),
    provider: getChatProvider(),
    config: chatLimitConfig(),
    sessionSecret: chatSessionSecret(),
    requireDistributedStore: requiresDistributedStore(),
    clientKey: clientKey(request.headers),
  });
}
