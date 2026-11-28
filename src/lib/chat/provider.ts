import type { ChatTurn } from "@/lib/schemas";

export type ChatChunk =
  | { readonly type: "text"; readonly text: string }
  | { readonly type: "usage"; readonly totalTokens: number }
  | { readonly type: "blocked" };

export interface ChatProvider {
  readonly name: string;
  stream(turns: readonly ChatTurn[], systemInstruction: string, signal: AbortSignal): AsyncIterable<ChatChunk>;
}

/** Provider failures mapped to a fixed set the route can turn into a safe message. */
export class ChatProviderError extends Error {
  constructor(
    readonly kind: "rate_limited" | "unavailable",
    message: string,
  ) {
    super(message);
    this.name = "ChatProviderError";
  }
}
