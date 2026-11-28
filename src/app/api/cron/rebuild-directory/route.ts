import { timingSafeEqual } from "node:crypto";

/**
 * GET /api/cron/rebuild-directory
 * Called by Vercel Cron (vercel.json) the morning after each VA list update (VA refreshes Monday,
 * Wednesday and Friday evenings). Triggers a deploy hook; the build's prebuild step downloads the
 * lists again, and a failed sync fails that build so the current deployment stays live.
 * Header: Authorization: Bearer <CRON_SECRET> (Vercel adds it automatically when CRON_SECRET is set).
 */
function authorised(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  const header = request.headers.get("authorization") ?? "";
  if (!secret || !header.startsWith("Bearer ")) return false;
  const provided = Buffer.from(header.slice(7));
  const expected = Buffer.from(secret);
  return provided.length === expected.length && timingSafeEqual(provided, expected);
}

export async function GET(request: Request) {
  if (!authorised(request)) {
    return Response.json({ error: "unauthorised" }, { status: 401 });
  }
  const hook = process.env.VERCEL_DEPLOY_HOOK_URL;
  if (!hook?.startsWith("https://api.vercel.com/")) {
    return Response.json({ error: "deploy_hook_not_configured" }, { status: 503 });
  }
  const response = await fetch(hook, { method: "POST", signal: AbortSignal.timeout(15_000) }).catch(() => null);
  if (!response?.ok) {
    return Response.json({ error: "deploy_hook_failed", status: response?.status ?? null }, { status: 502 });
  }
  return Response.json({ triggered: true }, { status: 202 });
}
