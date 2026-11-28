import { timingSafeEqual } from "node:crypto";
import { revalidatePath } from "next/cache";
import { revalidateRequestSchema } from "@/lib/schemas";
import { listPublicPaths } from "@/services/content";

/**
 * POST /api/content/revalidate
 * Header: Authorization: Bearer <CONTENT_WEBHOOK_SECRET>
 * Body:   { "paths": ["/roles/executive-assistant"] }
 *
 * Called by the content pipeline after a record changes in Supabase or the CMS.
 */
function authorised(request: Request): boolean {
  const secret = process.env.CONTENT_WEBHOOK_SECRET;
  const header = request.headers.get("authorization") ?? "";
  if (!secret || !header.startsWith("Bearer ")) return false;
  const provided = Buffer.from(header.slice(7));
  const expected = Buffer.from(secret);
  return provided.length === expected.length && timingSafeEqual(provided, expected);
}

export async function POST(request: Request) {
  if (!authorised(request)) {
    return Response.json({ error: "unauthorised" }, { status: 401 });
  }

  const body: unknown = await request.json().catch(() => null);
  const parsed = revalidateRequestSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "invalid_body", issues: parsed.error.issues.map((issue) => issue.message) }, { status: 400 });
  }

  const allowed = new Set(listPublicPaths());
  const accepted = parsed.data.paths.filter((path) => allowed.has(path));
  const rejected = parsed.data.paths.filter((path) => !allowed.has(path));
  for (const path of accepted) revalidatePath(path);

  return Response.json({ revalidated: accepted, rejected });
}
