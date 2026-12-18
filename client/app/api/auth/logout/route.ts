import { NextResponse } from "next/server";
import { getApiBaseUrl } from "@/config/api";

/**
 * Logout is handled on the client's own origin so the session cookies are always
 * removed, even if the backend is unreachable. The backend call is best effort
 * (the tokens are stateless JWTs, so nothing server-side needs revoking).
 */
export async function DELETE() {
  try {
    await fetch(`${getApiBaseUrl()}/auth/logout`, {
      method: "DELETE",
      signal: AbortSignal.timeout(3000),
    });
  } catch {
    // ignore: cookies are cleared below regardless
  }

  const res = NextResponse.json({ message: "Logged out" });
  for (const name of ["accessToken", "refreshToken"]) {
    res.cookies.set(name, "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });
  }
  return res;
}
