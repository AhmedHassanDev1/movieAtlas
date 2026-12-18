import { CookieOptions } from "express";

const isProduction = process.env.NODE_ENV === 'production'

// The client reaches this API through its own same-origin proxy (/api/*), so the
// cookies are first-party and "lax" is enough (no third-party "none" cookies).
const base: CookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: 'lax',
  path: '/',
}

// Lifetimes match the JWT expiry (config.ts) so a cookie never outlives its token.
export const AccessCookieOptions: CookieOptions = { ...base, maxAge: 15 * 60 * 1000 }
export const RefreshCookieOptions: CookieOptions = { ...base, maxAge: 7 * 24 * 60 * 60 * 1000 }

// Kept for callers/tests that need a single set of options.
export const Cookieoptions: CookieOptions = RefreshCookieOptions

// Attributes must match those used when setting the cookie, otherwise browsers ignore the clear.
export const ClearCookieOptions: CookieOptions = { ...base }
