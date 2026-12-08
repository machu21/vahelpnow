import type { ChatChunk, ChatProvider } from "./provider";

const ANSWERS: readonly { readonly match: RegExp; readonly reply: string }[] = [
  {
    match: /rate|pay|how much|70%/i,
    reply:
      "At 70% with a spouse and no other dependents, VA pays $2,032.55 a month under the rates effective December 1, 2026. See all [2027 rates](/rates/disability-compensation) or try the [disability calculator](/tools/va-disability-calculator).",
  },
  {
    match: /combine|va math|combined/i,
    reply: [
      "VA doesn't add ratings. It orders them highest first and applies each next rating to what's left, then rounds to the nearest 10.",
      "",
      "- 50% and 30% combine to 65",
      "- 65 rounds to 70%",
      "",
      "Try the [disability calculator](/tools/va-disability-calculator).",
    ].join("\n"),
  },
];

const FALLBACK =
  "I can help with general questions about VA disability ratings and pay. For your own claim, free accredited help is available: see [Free help](/free-help).";

/** Deterministic, free provider for local development and tests (CHAT_PROVIDER=mock). */
export function createMockProvider(): ChatProvider {
  return {
    name: "mock",
    async *stream(turns): AsyncIterable<ChatChunk> {
      const last = turns[turns.length - 1]?.content ?? "";
      const reply = ANSWERS.find((answer) => answer.match.test(last))?.reply ?? FALLBACK;
      for (const word of reply.split(/(?<= )/)) {
        await new Promise((resolve) => setTimeout(resolve, 8));
        yield { type: "text", text: word };
      }
      yield { type: "usage", totalTokens: Math.ceil(reply.length / 4) + 200 };
    },
  };
}
