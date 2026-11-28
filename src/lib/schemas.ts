import { z } from "zod";

export const revalidateRequestSchema = z.object({
  paths: z.array(z.string().startsWith("/").max(200)).min(1).max(50),
});

export const CHAT_LIMITS = {
  maxMessages: 12,
  maxUserChars: 800,
  maxAssistantChars: 2500,
  maxBodyBytes: 32_768,
  minFirstMessageDelayMs: 1500,
} as const;

const chatTurnSchema = z.discriminatedUnion("role", [
  z.object({ role: z.literal("user"), content: z.string().trim().min(1).max(CHAT_LIMITS.maxUserChars) }),
  z.object({ role: z.literal("assistant"), content: z.string().trim().min(1).max(CHAT_LIMITS.maxAssistantChars) }),
]);

export const chatRequestSchema = z.object({
  messages: z
    .array(chatTurnSchema)
    .min(1)
    .max(CHAT_LIMITS.maxMessages)
    .refine((turns) => turns.every((turn, index) => turn.role === (index % 2 === 0 ? "user" : "assistant")), {
      message: "Messages must alternate, starting and ending with the visitor.",
    })
    .refine((turns) => turns[turns.length - 1]?.role === "user", { message: "The last message must be from the visitor." }),
  /** Honeypot. Real visitors never see or fill it. */
  website: z.string().max(200).optional(),
  /** Milliseconds between opening the panel and sending the first message. */
  elapsedMs: z.number().int().min(0).max(86_400_000),
});

export type ChatRequest = z.infer<typeof chatRequestSchema>;
export type ChatTurn = ChatRequest["messages"][number];

/** Accreditation snapshot written by scripts/sync-accreditation.ts. Validated again on load: the file is external input. */
const nullableText = z.string().trim().min(1).max(200).nullable();
export const accreditationSnapshotSchema = z.object({
  syncedAt: z.string().datetime(),
  source: z.string().url().startsWith("https://www.va.gov/"),
  sample: z.boolean(),
  people: z.array(
    z.object({
      id: z.string().regex(/^\d{1,9}$/),
      kind: z.enum(["vso", "attorney", "agent"]),
      firstName: z.string().max(120),
      lastName: z.string().min(1).max(120),
      city: nullableText,
      state: z.string().regex(/^[A-Z]{2}$/).nullable(),
      zip: z.string().regex(/^\d{5}$/).nullable(),
      phone: nullableText,
      accreditedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
      organizations: z.array(z.string().min(1).max(10)).max(50),
    }),
  ),
  organizations: z.array(
    z.object({
      poa: z.string().min(1).max(10),
      name: z.string().min(1).max(200),
      phone: nullableText,
      city: nullableText,
      state: z.string().regex(/^[A-Z]{2}$/).nullable(),
    }),
  ),
});

