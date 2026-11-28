import "server-only";
import { ApiError, FinishReason, GoogleGenAI, ThinkingLevel, type GenerateContentConfig } from "@google/genai";
import { ChatProviderError, type ChatChunk, type ChatProvider } from "./provider";

/** Override with GEMINI_MODEL; confirm the id against Google's current model list before launch. */
const DEFAULT_MODEL = "gemini-3.8-flash";
const MAX_OUTPUT_TOKENS = 800;

const THINKING_LEVELS: Readonly<Record<string, ThinkingLevel>> = {
  minimal: ThinkingLevel.MINIMAL,
  low: ThinkingLevel.LOW,
  medium: ThinkingLevel.MEDIUM,
};

export function createGeminiProvider(apiKey: string, model = process.env.GEMINI_MODEL || DEFAULT_MODEL): ChatProvider {
  const client = new GoogleGenAI({ apiKey });
  const thinkingLevel = THINKING_LEVELS[process.env.GEMINI_THINKING_LEVEL ?? ""];

  return {
    name: `gemini:${model}`,
    async *stream(turns, systemInstruction, signal): AsyncIterable<ChatChunk> {
      const config: GenerateContentConfig = {
        systemInstruction,
        maxOutputTokens: MAX_OUTPUT_TOKENS,
        temperature: 0.3,
        abortSignal: signal,
        ...(thinkingLevel ? { thinkingConfig: { thinkingLevel } } : {}),
      };

      let response: AsyncGenerator<Awaited<ReturnType<GoogleGenAI["models"]["generateContent"]>>>;
      try {
        response = await client.models.generateContentStream({
          model,
          contents: turns.map((turn) => ({ role: turn.role === "assistant" ? "model" : "user", parts: [{ text: turn.content }] })),
          config,
        });
      } catch (error) {
        throw toProviderError(error);
      }

      let totalTokens = 0;
      try {
        for await (const chunk of response) {
          if (chunk.promptFeedback?.blockReason) {
            yield { type: "blocked" };
            return;
          }
          const text = chunk.text;
          if (text) yield { type: "text", text };
          totalTokens = chunk.usageMetadata?.totalTokenCount ?? totalTokens;
          const finish = chunk.candidates?.[0]?.finishReason;
          if (finish === FinishReason.SAFETY || finish === FinishReason.RECITATION) {
            yield { type: "blocked" };
            break;
          }
        }
      } catch (error) {
        throw toProviderError(error);
      } finally {
        if (totalTokens > 0) yield { type: "usage", totalTokens };
      }
    },
  };
}

function toProviderError(error: unknown): ChatProviderError {
  if (error instanceof ApiError) {
    console.error(`[chat] gemini error ${error.status}`);
    return new ChatProviderError(error.status === 429 ? "rate_limited" : "unavailable", `Gemini returned ${error.status}`);
  }
  console.error("[chat] gemini request failed", error instanceof Error ? error.name : "unknown");
  return new ChatProviderError("unavailable", "Gemini request failed");
}
