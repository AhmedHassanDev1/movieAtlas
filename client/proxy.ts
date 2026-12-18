import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
import { NextRequest, NextResponse } from "next/server";

const intlMiddleware = createMiddleware(routing);

export default function proxy(request: NextRequest) {
  // The access cookie lives 15 minutes; the refresh cookie marks a live session
  // (an expired access token is renewed transparently by the API client).
  const hasSession = Boolean(request.cookies.get("refreshToken"));

  const pathname = request.nextUrl.pathname;

  const isAuthPage =
    pathname.endsWith("/login") ||
    pathname.endsWith("/signup");

  const isProtectedPage = pathname.includes("/editeprofile");

  if (hasSession && isAuthPage) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  if (!hasSession && isProtectedPage) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};