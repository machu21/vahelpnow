import { NextResponse, type NextRequest } from "next/server";
import { isUnknownContentPath } from "@/services/content";

/**
 * With Cache Components the prerendered shell streams with a 200 before a page can call notFound().
 * Unknown slugs are caught here instead and rewritten to a path no route matches, which renders
 * not-found.tsx with a real 404 status.
 */
export function proxy(request: NextRequest) {
  if (isUnknownContentPath(request.nextUrl.pathname)) {
    return NextResponse.rewrite(new URL("/404", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/benefits/:slug+", "/guides/:slug+", "/accredited-representatives/:slug+"],
};
