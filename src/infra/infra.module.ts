import { Global, Inject, Logger, Module, type OnApplicationShutdown } from '@nestjs/common';
import { Redis } from 'ioredis';
import type { Pool } from 'pg';
import { ENV, type Env } from '../config/env.js';
import { createDb, createPool } from '../db/client.js';
import { CacheService } from './cache.service.js';
import { DB, PG_POOL, REDIS } from './tokens.js';

const logger = new Logger('Infra');

@Global()
@Module({
  providers: [
    {
      provide: PG_POOL,
      inject: [ENV],
      useFactory: (env: Env) => {
        const pool = createPool(env.DATABASE_URL);
        // Sin este manejador, perder una conexión inactiva tumbaría el proceso.
        pool.on('error', (err) => logger.error({ err }, 'Conexión de PostgreSQL perdida'));
        return pool;
      },
    },
    { provide: DB, inject: [PG_POOL], useFactory: createDb },
    {
      provide: REDIS,
      inject: [ENV],
      useFactory: (env: Env) => {
        // Conexión solo para la caché: falla enseguida para poder seguir con la base de datos.
        // Las colas y los sockets tendrán las suyas.
        const redis = new Redis(env.REDIS_URL, { maxRetriesPerRequest: 1, enableOfflineQueue: false, commandTimeout: 500 });
        redis.on('error', (err: Error) => logger.warn({ err }, 'Redis no disponible'));
        return redis;
      },
    },
    CacheService,
  ],
  exports: [PG_POOL, DB, REDIS, CacheService],
})
export class InfraModule implements OnApplicationShutdown {
  constructor(
    @Inject(PG_POOL) private readonly pool: Pool,
    @Inject(REDIS) private readonly redis: Redis,
  ) {}

  async onApplicationShutdown(): Promise<void> {
    this.redis.disconnect();
    await this.pool.end();
  }
}
