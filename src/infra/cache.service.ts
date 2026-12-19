import { Inject, Injectable, Logger } from '@nestjs/common';
import type { Redis } from 'ioredis';
import type { z } from 'zod';
import { REDIS } from './tokens.js';

/** ±10 %, para que las claves creadas a la vez no caduquen a la vez. */
const withJitter = (seconds: number): number => Math.max(1, Math.round(seconds * (0.9 + Math.random() * 0.2)));

@Injectable()
export class CacheService {
  private readonly logger = new Logger(CacheService.name);

  constructor(@Inject(REDIS) private readonly redis: Redis) {}

  /** Lee de la caché o, si no está o Redis falla, de `load`. */
  async getOrLoad<T>(key: string, ttlSeconds: number, schema: z.ZodType<T>, load: () => Promise<T>): Promise<T> {
    const hit = await this.read(key, schema);
    if (hit !== undefined) return hit;
    const value = await load();
    try {
      await this.redis.set(key, JSON.stringify(value), 'EX', withJitter(ttlSeconds));
    } catch (err) {
      this.logger.warn({ err, key }, 'No se pudo escribir en la caché');
    }
    return value;
  }

  /** Se llama después del commit. Si falla, el TTL lo corrige. */
  async invalidate(...keys: string[]): Promise<void> {
    try {
      await this.redis.del(...keys);
    } catch (err) {
      this.logger.warn({ err, keys }, 'No se pudo invalidar la caché');
    }
  }

  private async read<T>(key: string, schema: z.ZodType<T>): Promise<T | undefined> {
    try {
      const raw = await this.redis.get(key);
      return raw === null ? undefined : schema.parse(JSON.parse(raw));
    } catch (err) {
      this.logger.warn({ err, key }, 'No se pudo leer de la caché');
      return undefined;
    }
  }
}
