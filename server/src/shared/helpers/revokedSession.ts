/** Redis key marking a logged out session; access and refresh tokens of one login share the sid. */
export const revokedSessionKey = (sid: string) => `revoked_session:${sid}`
