import { Global, Module } from '@nestjs/common';
import IORedis from 'ioredis';
import { CacheService } from '../services/cache.service';

class RedisMock {
  private cache = new Map<string, { value: string; expiry?: number }>();
  
  async set(key: string, value: string, ...args: any[]) {
    let ttl: number | undefined = undefined;
    if (args[0] === 'EX' && typeof args[1] === 'number') {
      ttl = args[1];
    }
    const expiry = ttl ? Date.now() + ttl * 1000 : undefined;
    this.cache.set(key, { value, expiry });
  }

  async get(key: string) {
    const item = this.cache.get(key);
    if (!item) return null;
    if (item.expiry && Date.now() > item.expiry) {
      this.cache.delete(key);
      return null;
    }
    return item.value;
  }

  async del(key: string) {
    this.cache.delete(key);
  }
}

const mockRedisInstance = new RedisMock();

// Use the real Redis when CACHE_URL is set (required in production: verification
// codes must survive restarts/redeploys); otherwise fall back to the in-memory mock.
function createRedisClient() {
  const url = process.env.CACHE_URL;
  if (!url) {
    if (process.env.NODE_ENV === 'production') {
      console.warn('CACHE_URL is not set: using in-memory cache (verification codes are lost on restart).');
    }
    return mockRedisInstance;
  }
  const client = new IORedis(url, { maxRetriesPerRequest: 2, lazyConnect: false });
  client.on('error', (err) => console.error('Redis error:', err.message));
  return client;
}

@Global()
@Module({
  providers: [
    {
      provide: 'REDIS_CLIENT',
      useFactory: createRedisClient,
    },
    CacheService,
  ],
  exports: ["REDIS_CLIENT", CacheService],
})
export class RedisModule {}