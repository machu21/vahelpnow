/**
 * Project memory retrieval.
 *
 *   npm run rag -- "booking form zod"          keyword search over .rag/*.md
 *   npm run rag -- --source mistakes "css"     restrict to one file
 *   npm run rag:sync                           upsert entries into Supabase project_memory
 */
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { loadRagEntries, searchEntries, type RagSource } from "../src/lib/rag";

async function search(args: string[]): Promise<void> {
  let source: RagSource | undefined;
  const terms: string[] = [];
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === "--source") {
      const value = args[i + 1];
      if (value !== "mistakes" && value !== "changes" && value !== "goals") {
        throw new Error("--source must be mistakes, changes or goals");
      }
      source = value;
      i += 1;
    } else {
      terms.push(arg);
    }
  }

  const query = terms.join(" ").trim();
  if (!query) {
    console.error('Usage: npm run rag -- [--source mistakes|changes|goals] "<query>"');
    process.exitCode = 1;
    return;
  }

  const entries = (await loadRagEntries()).filter((entry) => !source || entry.source === source);
  const hits = searchEntries(entries, query);
  if (hits.length === 0) {
    console.log(`No memory entries match "${query}".`);
    return;
  }
  for (const hit of hits) {
    console.log(`\n── .rag/${hit.source}.md:${hit.line}  (score ${hit.score.toFixed(2)})`);
    console.log(hit.text);
  }
}

async function sync(): Promise<void> {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    console.error("rag:sync needs SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.");
    process.exitCode = 1;
    return;
  }
  const client = createClient(url, key, { auth: { persistSession: false } });
  const rows = (await loadRagEntries()).map((entry) => ({
    source: entry.source,
    content: entry.text,
    content_hash: createHash("sha256").update(`${entry.source}:${entry.text}`).digest("hex"),
  }));
  const { error } = await client.from("project_memory").upsert(rows, { onConflict: "content_hash", ignoreDuplicates: true });
  if (error) {
    console.error(`Sync failed: ${error.message}`);
    process.exitCode = 1;
    return;
  }
  console.log(`Synced ${rows.length} entries to project_memory.`);
}

const [, , ...argv] = process.argv;
const run = argv[0] === "--sync" ? sync() : search(argv);
run.catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
