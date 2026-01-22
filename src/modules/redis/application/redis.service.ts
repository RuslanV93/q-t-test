import { Injectable, Inject, Logger } from '@nestjs/common';
import Redis from 'ioredis';
import { REDIS_CLIENT } from '../redis.module';

@Injectable()
export class RedisCacheService {
  private logger = new Logger('RedisCacheService');
  private readonly DEFAULT_TTL = 300;

  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

  async get<T>(key: string): Promise<T | null> {
    try {
      const data = await this.redis.get(key);
      if (!data) return null;

      return this.safeJsonParse<T>(data);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : (error as string);
      this.logger.error(`Error getting cache key ${key}: ${message}`);
      return null;
    }
  }

  async set(
    key: string,
    value: any,
    ttl: number = this.DEFAULT_TTL,
  ): Promise<void> {
    try {
      await this.redis.setex(key, ttl, JSON.stringify(value));
    } catch (error) {
      const message =
        error instanceof Error ? error.message : (error as string);
      this.logger.error(`Error setting cache key ${key}: ${message}`);
    }
  }

  async del(key: string): Promise<void> {
    try {
      await this.redis.del(key);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : (error as string);
      this.logger.error(`Error deleting cache key ${key}: ${message}`);
    }
  }

  async delPattern(pattern: string): Promise<void> {
    try {
      const keys = await this.redis.keys(pattern);
      if (keys.length > 0) {
        await this.redis.del(...keys);
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : (error as string);
      this.logger.error(`Error deleting cache pattern ${pattern}: ${message}`);
    }
  }

  async invalidateArticleCache(articleId: string): Promise<void> {
    await this.del(`article:${articleId}`);
    await this.delPattern('articles:list:*');
  }

  async invalidateAllArticlesCache(): Promise<void> {
    await this.delPattern('article:*');
    await this.delPattern('articles:list:*');
  }

  safeJsonParse<T>(value: string): T {
    return JSON.parse(value) as T;
  }
}
