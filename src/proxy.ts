import { NextResponse, type NextRequest } from "next/server";
import { isUnknownContentPath } from "@/services/content";

/**
 * Path no route matches, so both `next start` and Vercel render not-found.tsx with a real 404.
 * Not "/404": Vercel serves the prerendered /404 route like any cached page, with a 200 (soft 404).
 */
export const UNMATCHED_PATH = "/vhn-unknown-content";

/**
 * With Cache Components the prerendered shell streams with a 200 before a page can call notFound().
 * Unknown slugs are caught here instead and rewritten to UNMATCHED_PATH.
 */
export function proxy(request: NextRequest) {
  if (isUnknownContentPath(request.nextUrl.pathname)) {
    return NextResponse.rewrite(new URL(UNMATCHED_PATH, request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/benefits/:slug+", "/guides/:slug+", "/accredited-representatives/:slug+"],
};
