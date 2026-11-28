import { appendFile, readFile } from "node:fs/promises";
import path from "node:path";

export type RagSource = "mistakes" | "changes" | "goals";

export interface RagEntry {
  readonly source: RagSource;
  readonly id: string;
  readonly text: string;
  readonly line: number;
}

export interface RagHit extends RagEntry {
  readonly score: number;
}

const SOURCES: readonly RagSource[] = ["mistakes", "changes", "goals"];
const STOP_WORDS = new Set(["the", "a", "an", "and", "or", "of", "to", "in", "on", "for", "with", "is", "it", "by", "at", "be"]);

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9_.\-/]+/)
    .flatMap((token) => [token, ...token.split(/[./\-]/)])
    .filter((token) => token.length > 1 && !STOP_WORDS.has(token));
}

/**
 * Splits a .rag markdown file into retrievable entries.
 * mistakes.md: one entry per `[date] | ...` line.
 * changes.md: one entry per `## ` section.
 * goals.md: one entry per checklist line, prefixed with its section heading.
 */
export function parseRagFile(source: RagSource, markdown: string): RagEntry[] {
  const lines = markdown.split(/\r?\n/);

  if (source === "mistakes") {
    return lines.flatMap((text, index) =>
      /^\[\d{4}-\d{2}-\d{2}\]\s*\|/.test(text) ? [{ source, id: `mistakes:${index + 1}`, text, line: index + 1 }] : [],
    );
  }

  if (source === "goals") {
    let heading = "";
    return lines.flatMap((text, index) => {
      if (text.startsWith("## ")) heading = text.slice(3).trim();
      if (!/^- \[[ x~]\]/.test(text)) return [];
      return [{ source, id: `goals:${index + 1}`, text: `${heading} · ${text}`, line: index + 1 }];
    });
  }

  const entries: RagEntry[] = [];
  let start = -1;
  const flush = (end: number) => {
    if (start < 0) return;
    const text = lines.slice(start, end).join("\n").trim();
    entries.push({ source, id: `changes:${start + 1}`, text, line: start + 1 });
  };
  lines.forEach((text, index) => {
    if (text.startsWith("## ")) {
      flush(index);
      start = index;
    }
  });
  flush(lines.length);
  return entries;
}

/** Term-frequency scoring with an IDF weight. Good enough for a few hundred entries. */
export function searchEntries(entries: readonly RagEntry[], query: string, limit = 8): RagHit[] {
  const terms = [...new Set(tokenize(query))];
  if (terms.length === 0) return [];

  const docs = entries.map((entry) => ({ entry, tokens: tokenize(entry.text) }));
  const documentFrequency = new Map<string, number>();
  for (const term of terms) {
    documentFrequency.set(term, docs.filter((doc) => doc.tokens.includes(term)).length);
  }

  return docs
    .map(({ entry, tokens }) => {
      let score = 0;
      for (const term of terms) {
        const tf = tokens.filter((token) => token === term).length;
        if (tf === 0) continue;
        const idf = Math.log(1 + docs.length / (documentFrequency.get(term) ?? 1));
        score += (tf / (tf + 1.2)) * idf;
      }
      // Mistakes carry prevention rules; rank them first when relevance ties.
      if (score > 0 && entry.source === "mistakes") score *= 1.25;
      return { ...entry, score };
    })
    .filter((hit) => hit.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export async function loadRagEntries(root = process.cwd()): Promise<RagEntry[]> {
  const files = await Promise.all(
    SOURCES.map(async (source) => parseRagFile(source, await readFile(path.join(root, ".rag", `${source}.md`), "utf8"))),
  );
  return files.flat();
}

export interface MistakeInput {
  readonly agent: string;
  readonly context: string;
  readonly rootCause: string;
  readonly preventionRule: string;
  readonly date?: Date;
}

export function formatMistake({ agent, context, rootCause, preventionRule, date = new Date() }: MistakeInput): string {
  const clean = (value: string) => value.replace(/\|/g, "/").replace(/\s+/g, " ").trim();
  return `[${date.toISOString().slice(0, 10)}] | ${clean(agent)} | ${clean(context)} | ${clean(rootCause)} | ${clean(preventionRule)}`;
}

export async function appendMistake(input: MistakeInput, root = process.cwd()): Promise<void> {
  await appendFile(path.join(root, ".rag", "mistakes.md"), `${formatMistake(input)}\n`, "utf8");
}
