import type { Redis } from 'ioredis'

/** Redis key marking a logged out session; access and refresh tokens of one login share the sid. */
export const revokedSessionKey = (sid: string) => `revoked_session:${sid}`

const bootedAt = Math.floor(Date.now() / 1000)

export async function isRevoked(redis: Redis, { sid, iat }: { sid?: string; iat?: number }) {
    // Without CACHE_URL the logout list lives in memory, so no token older than this process is trusted.
    if (!process.env.CACHE_URL && iat !== undefined && iat < bootedAt) return true
    return !!sid && !!(await redis.get(revokedSessionKey(sid)))
}
