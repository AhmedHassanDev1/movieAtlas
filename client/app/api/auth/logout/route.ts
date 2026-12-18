import { NextResponse } from "next/server";
import { getApiBaseUrl } from "@/config/api";

/**
 * Logout is handled on the client's own origin so the session cookies are always
 * removed, even if the backend is unreachable. The backend call carries the
 * cookies so it can revoke the session; it is best effort.
 */
export async function DELETE(req: Request) {
  try {
    await fetch(`${getApiBaseUrl()}/auth/logout`, {
      method: "DELETE",
      headers: { cookie: req.headers.get("cookie") ?? "" },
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
