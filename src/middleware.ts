import { NextResponse, type NextRequest } from "next/server";

/**
 * /en/... redirects to the unprefixed English URL (English lives at the root,
 * Khmer under /km — each has real routes, so ISR caching works for both).
 *
 * /admin is protected by the pages themselves (requireUser verifies the
 * session and redirects to /admin/login with a relative URL), so the admin
 * also works when another domain forwards /admin here.
 */
export function middleware(request: NextRequest) {
  const url = request.nextUrl.clone();
  url.pathname = request.nextUrl.pathname.slice(3) || "/";
  return NextResponse.redirect(url, 308);
}

export const config = { matcher: ["/en", "/en/:path*"] };
