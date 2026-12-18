import { CanActivate, ExecutionContext, Inject, Injectable, UnauthorizedException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { JwtService } from "@nestjs/jwt";
import { IS_PUBLIC_KEY } from "../decorators/publicRoute.decorator";
import { ConfigService } from "@nestjs/config";
import type { Redis } from "ioredis";
import { revokedSessionKey } from "../helpers/revokedSession";
import { TokenPayloadType } from "src/auth/auth.types";
import { IS_REFRESH } from "../decorators/RefreshRoute.decorator";


@Injectable()
export class RefreshTokenGuard implements CanActivate {
    constructor(
        private jwtService: JwtService,
        private reflector: Reflector,
        private config: ConfigService,
        @Inject('REDIS_CLIENT') private redis: Redis
    ) { }
    async canActivate(context: ExecutionContext): Promise<boolean> {
        const isPublic = this.reflector.getAllAndOverride<boolean>(
            IS_PUBLIC_KEY,
            [context.getHandler(), context.getClass()],
        );

        const isRefresh =
            this.reflector.getAllAndOverride<boolean>(
                IS_REFRESH,
                [context.getHandler(), context.getClass()]
            );



        if (isPublic && !isRefresh) return true

        const req = context.switchToHttp().getRequest()
        const refreshToken = req.cookies?.refreshToken
        if (!refreshToken) throw new UnauthorizedException("Invalid refresh token.")



        let payload: TokenPayloadType;
        try {
            payload = await this.jwtService.verifyAsync(refreshToken, {
                secret: this.config.get<string>("JWT_REFRESH_SECRET"),
            });
        } catch {
            throw new UnauthorizedException("Invalid refresh token.");
        }
        if (payload.sid && await this.redis.get(revokedSessionKey(payload.sid))) {
            throw new UnauthorizedException("Invalid refresh token.");
        }
        req.user = payload
        return true
    }
}