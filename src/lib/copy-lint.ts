export const BANNED_PHRASES = [
  "delve",
  "elevate",
  "unleash",
  "seamless",
  "game-changer",
  "game changer",
  "revolutionize",
  "revolutionise",
  "tapestry",
  "empower",
  "unlock your potential",
  "in today's fast-paced world",
  "cutting-edge",
  "cutting edge",
  "tailored solutions",
  "leverage",
  "synergy",
  "world-class",
  // Veterans-benefits domain: never imply government status or promise outcomes.
  "official site",
  "official va",
  "va-approved",
  "va-endorsed",
  "government-approved",
  "guaranteed",
  "maximize your rating",
  "loophole",
  "insider secret",
] as const;

/** Returns each banned phrase found in `text`, matched on word boundaries and case-insensitively. */
export function findBannedPhrases(text: string): string[] {
  const normalised = text.toLowerCase().replace(/[’‘]/g, "'");
  return BANNED_PHRASES.filter((phrase) => {
    const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    // Stems catch inflections: "elevates", "empowering", "seamlessly".
    return new RegExp(`\\b${escaped}`, "i").test(normalised);
  });
}
