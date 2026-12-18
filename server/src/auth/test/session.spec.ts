import { JwtService } from '@nestjs/jwt';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { AuthService } from '../auth.service';
import { AccessTokenGuard } from 'src/shared/guard/JwtAuthGuard.guard';
import { RefreshTokenGuard } from 'src/shared/guard/RefreshTokenGuard.guard';
import { OptionalAuthGuard } from 'src/shared/guard/OptionalAuth.guard';
import { EditeProfileDTO } from 'src/user/dto/userEdite.dto';

const secrets: Record<string, string> = { JWT_ACCESS_SECRET: 'a', JWT_REFRESH_SECRET: 'r' };
const config = { get: (key: string) => secrets[key] } as any;
const store = new Map<string, string>();
const redis = {
  get: async (key: string) => store.get(key) ?? null,
  set: async (key: string, value: string) => void store.set(key, value),
} as any;
const jwt = new JwtService({});
const reflector = { getAllAndOverride: () => false } as any;
const auth = new AuthService(config, {} as any, {} as any, redis, jwt);
const user = { id: 'u1', email: 'u@example.test', user_name: 'User' };

const context = (req: object) =>
  ({ switchToHttp: () => ({ getRequest: () => req }), getHandler: () => 0, getClass: () => 0 }) as any;

describe('logout revokes the session', () => {
  const access = new AccessTokenGuard(jwt, reflector, config, redis);
  const refresh = new RefreshTokenGuard(jwt, reflector, config, redis);
  const optional = new OptionalAuthGuard(jwt, config, redis);

  it('rejects both tokens afterwards and leaves other logins alone', async () => {
    const first = await auth.generateRefreshAndAccessTokens(user);
    const other = await auth.generateRefreshAndAccessTokens(user);
    const cookies = { accessToken: first.access, refreshToken: first.refresh };

    await expect(access.canActivate(context({ cookies }))).resolves.toBe(true);
    await auth.revokeSession(first.refresh);

    await expect(access.canActivate(context({ cookies }))).rejects.toThrow('Invalid access token.');
    await expect(refresh.canActivate(context({ cookies }))).rejects.toThrow('Invalid refresh token.');
    const anonymous: { cookies: object; viewerId?: string } = { cookies };
    await optional.canActivate(context(anonymous));
    expect(anonymous.viewerId).toBeUndefined();
    await expect(access.canActivate(context({ cookies: { accessToken: other.access } }))).resolves.toBe(true);
  });

  it('keeps the session id when an access token is refreshed', async () => {
    const first = await auth.generateRefreshAndAccessTokens(user);
    const payload = jwt.decode(first.refresh);
    const renewed = await auth.generateRefreshAndAccessTokens(payload);
    await auth.revokeSession(first.refresh);
    await expect(access.canActivate(context({ cookies: { accessToken: renewed.access } }))).rejects.toThrow();
  });

  it('ignores a forged token', async () => {
    store.clear();
    await auth.revokeSession(await jwt.signAsync({ sid: 'x' }, { secret: 'wrong' }));
    expect(store.size).toBe(0);
  });
});

describe('privacy settings input', () => {
  const errors = (body: object) => validate(plainToInstance(EditeProfileDTO, body));
  it('accepts booleans only', async () => {
    expect(await errors({ allow_rating: false, allow_watchlist: true })).toHaveLength(0);
    expect(await errors({ allow_rating: null })).toHaveLength(1);
    expect(await errors({ allow_watchlist: 'false' })).toHaveLength(1);
  });
});

describe('in-memory fallback (no CACHE_URL)', () => {
  const saved = process.env.CACHE_URL;
  afterEach(() => { if (saved === undefined) delete process.env.CACHE_URL; else process.env.CACHE_URL = saved; });

  it('distrusts sessions issued before this process started', async () => {
    const old = await jwt.signAsync({ ...user, sid: 's', iat: 1000 }, { secret: 'a' });
    const guard = new AccessTokenGuard(jwt, reflector, config, redis);

    process.env.CACHE_URL = 'redis://cache';
    await expect(guard.canActivate(context({ cookies: { accessToken: old } }))).resolves.toBe(true);

    process.env.CACHE_URL = '';
    await expect(guard.canActivate(context({ cookies: { accessToken: old } }))).rejects.toThrow('Invalid access token.');
  });
});
