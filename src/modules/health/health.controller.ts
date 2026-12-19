import { Controller, Get, Inject, Logger, ServiceUnavailableException } from '@nestjs/common';
import type { Redis } from 'ioredis';
import type { Pool } from 'pg';
import { PG_POOL, REDIS } from '../../infra/tokens.js';

type Check = 'up' | 'down';

@Controller('health')
export class HealthController {
  private readonly logger = new Logger(HealthController.name);

  constructor(
    @Inject(PG_POOL) private readonly pool: Pool,
    @Inject(REDIS) private readonly redis: Redis,
  ) {}

  /** El proceso responde. No mira dependencias: reiniciarlo no arregla una base caída. */
  @Get()
  live(): { status: 'ok' } {
    return { status: 'ok' };
  }

  /** Puede recibir tráfico. Sin Redis sigue funcionando, más lento; sin base de datos, no. */
  @Get('ready')
  async ready(): Promise<{ status: 'ok'; database: Check; redis: Check }> {
    const [database, redis] = await Promise.all([
      this.check('PostgreSQL', () => this.pool.query('select 1')),
      this.check('Redis', () => this.redis.ping()),
    ]);
    if (database === 'down') throw new ServiceUnavailableException('La base de datos no responde.');
    return { status: 'ok', database, redis };
  }

  private async check(name: string, probe: () => Promise<unknown>): Promise<Check> {
    try {
      await probe();
      return 'up';
    } catch (err) {
      this.logger.warn({ err }, `${name} no responde`);
      return 'down';
    }
  }
}
