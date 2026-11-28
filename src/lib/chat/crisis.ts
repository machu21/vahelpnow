import { CRISIS_LINE } from "@/content/site";

/**
 * Deterministic, model-independent check for self-harm or suicide language. Runs on the client and
 * on the server before any model call. It errs toward showing crisis resources: a false positive costs
 * one extra message; a false negative could cost far more.
 */
const PATTERNS: readonly RegExp[] = [
  /\bsuicid/i,
  /\bkill(ing)?\s+my\s?self\b/i,
  /\bend(ing)?\s+(it\s+all|my\s+life)\b/i,
  /\b(want|wanna|going|plan(ning)?)\s+to\s+die\b/i,
  /\bself[\s-]?harm/i,
  /\bhurt(ing)?\s+my\s?self\b/i,
  /\bno\s+(reason|point)\s+(to|in)\s+(live|living|go(ing)?\s+on)\b/i,
  /\bbetter\s+off\s+(dead|without\s+me)\b/i,
  /\bdon'?t\s+want\s+to\s+(live|be\s+alive|be\s+here)\b/i,
  /\boverdose\b/i,
];

export function detectCrisis(text: string): boolean {
  const normalised = text.replace(/[’‘]/g, "'");
  return PATTERNS.some((pattern) => pattern.test(normalised));
}

export const CRISIS_REPLY = [
  "It sounds like you may be going through something really hard. You don't have to handle it alone, and you can talk to someone right now.",
  "",
  `- **${CRISIS_LINE.call}** (${CRISIS_LINE.name}, 24/7, free and confidential)`,
  `- **${CRISIS_LINE.text}**`,
  "- Chat online at VeteransCrisisLine.net",
  "",
  "If you are in immediate danger, call 911.",
].join("\n");
