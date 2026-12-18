import { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { InteractionController } from 'src/interaction/controller/interaction.controller';
import { InteractionsService } from 'src/interaction/service/Interactions.service';
import { RatingService } from 'src/interaction/service/rating.service';
import { WatchListService } from 'src/interaction/service/watchlist.service';
import { PrismaService } from 'src/shared/services/prisma.service';
import { UploadService } from 'src/shared/services/upload.service';
import { UserController } from '../user.controller';
import { UserService } from '../user.service';

const OWNER = '3f8a1c2e-9b4d-4e6f-8a1b-2c3d4e5f6a7b';
const OTHER = '7c9e2a4b-1d3f-4a5c-9e8d-6b5a4c3d2e1f';
const SECRETS: Record<string, string> = { JWT_ACCESS_SECRET: 'a-secret', JWT_REFRESH_SECRET: 'r-secret' };

describe('privacy settings over HTTP', () => {
  let app: INestApplication;
  let flags: Record<string, boolean>;
  const jwt = new JwtService();
  const list = { data: [], meta: {} };

  const cookie = (id: string, name = 'accessToken', secret = 'a-secret') =>
    `${name}=${jwt.sign({ id }, { secret, expiresIn: '5m' })}`;

  beforeAll(async () => {
    const prisma = {
      user: { findUnique: jest.fn(async () => flags) },
      ...Object.fromEntries(
        ['rating', 'review', 'watchlist', 'watched', 'userInterest'].map((m) => [m, { count: jest.fn(async () => 4) }]),
      ),
    };
    const moduleRef = await Test.createTestingModule({
      controllers: [UserController, InteractionController],
      providers: [
        UserService,
        InteractionsService,
        JwtService,
        { provide: ConfigService, useValue: { get: (key: string) => SECRETS[key] } },
        { provide: PrismaService, useValue: prisma },
        { provide: UploadService, useValue: {} },
        { provide: 'REDIS_CLIENT', useValue: { get: jest.fn(async () => null) } },
        { provide: RatingService, useValue: { getUserRating: jest.fn(async () => list) } },
        { provide: WatchListService, useValue: { getUserWatchList: jest.fn(async () => list) } },
      ],
    }).compile();
    app = moduleRef.createNestApplication();
    app.use(cookieParser());
    await app.init();
  });

  afterAll(() => app.close());

  beforeEach(() => {
    flags = { allow_rating: false, allow_watchlist: false, allow_reviews: false, allow_watched: false, allow_interest: false };
  });

  const get = (path: string, cookies?: string) => {
    const req = request(app.getHttpServer()).get(path);
    return cookies ? req.set('Cookie', cookies) : req;
  };

  describe.each(['rating', 'watchlist'])('hidden %s list', (name) => {
    const path = `/user/${OWNER}/${name}`;

    it('is refused to anonymous visitors', () => get(path).expect(403));
    it('is refused to another signed-in user', () => get(path, cookie(OTHER)).expect(403));
    it('is refused to a forged token', () => get(path, cookie(OWNER, 'accessToken', 'wrong')).expect(403));
    it('is readable by its owner', () => get(path, cookie(OWNER)).expect(200));
    it('is readable by its owner with only the refresh cookie', () =>
      get(path, cookie(OWNER, 'refreshToken', 'r-secret')).expect(200));
    it('does not accept a refresh token presented as an access token', () =>
      get(path, cookie(OWNER, 'accessToken', 'r-secret')).expect(403));

    it('is public when the owner allows it', async () => {
      flags[`allow_${name}`] = true;
      await get(path).expect(200);
    });
  });

  it('hides each list independently', async () => {
    flags.allow_watchlist = true;
    await get(`/user/${OWNER}/watchlist`).expect(200);
    await get(`/user/${OWNER}/rating`).expect(403);
  });

  it('returns null counts for hidden lists to others, real counts to the owner', async () => {
    flags.allow_watchlist = true;
    const hidden = { rating_count: null, reviews_count: null, watchlist_count: 4, watched_count: null, interests_count: null };
    expect((await get(`/interaction/${OWNER}/user`).expect(200)).body).toEqual(hidden);
    expect((await get(`/interaction/${OWNER}/user`, cookie(OTHER)).expect(200)).body).toEqual(hidden);
    expect((await get(`/interaction/${OWNER}/user`, cookie(OWNER)).expect(200)).body.rating_count).toBe(4);
  });
});
