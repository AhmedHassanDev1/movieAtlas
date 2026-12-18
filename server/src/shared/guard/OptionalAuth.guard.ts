import { CanActivate, ExecutionContext, Inject, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import type { Redis } from "ioredis";
import { revokedSessionKey } from "../helpers/revokedSession";

/**
 * For public routes whose response depends on who is asking: identifies the caller
 * when a valid session cookie is present and never rejects the request.
 * The refresh token is accepted too, so an owner whose 15 minute access token just
 * expired (including during server-side rendering) still sees their own private data.
 */
@Injectable()
export class OptionalAuthGuard implements CanActivate {
    constructor(
        private readonly jwtService: JwtService,
        private readonly config: ConfigService,
        @Inject('REDIS_CLIENT') private readonly redis: Redis
    ) { }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const req = context.switchToHttp().getRequest()
        const candidates = [
            [req.cookies?.accessToken, "JWT_ACCESS_SECRET"],
            [req.cookies?.refreshToken, "JWT_REFRESH_SECRET"],
        ]
        for (const [token, secretName] of candidates) {
            if (!token) continue
            try {
                const { id, sid } = await this.jwtService.verifyAsync(token, {
                    secret: this.config.get<string>(secretName),
                })
                if (sid && await this.redis.get(revokedSessionKey(sid))) continue
                req.viewerId = id
                break
            } catch {
                // invalid or expired: try the next one, otherwise stay anonymous
            }
        }
        return true
    }
}
