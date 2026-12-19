import { apiErrorSchema, categoryListSchema } from '@jaimejosu3/resuelve-contracts';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Db } from '../src/db/client.js';
import { seedCategories } from '../src/db/seed.js';
import { DB } from '../src/infra/tokens.js';
import { startApp, type TestApp } from './app.js';

// Un puerto donde no escucha nadie.
const NOWHERE = '127.0.0.1:1';

let server: TestApp | undefined;
afterEach(async () => {
  await server?.close();
  server = undefined;
  vi.unstubAllEnvs();
});

describe('con Redis caído', () => {
  it('el catálogo sale de la base de datos y la API sigue lista', async () => {
    vi.stubEnv('REDIS_URL', `redis://${NOWHERE}/1`);
    server = await startApp();
    await seedCategories(server.app.get<Db>(DB));

    const response = await fetch(`${server.url}/v1/catalog/categories`);
    expect(response.status).toBe(200);
    expect(categoryListSchema.parse(await response.json()).categories).toHaveLength(9);

    const ready = await fetch(`${server.url}/health/ready`);
    expect(ready.status).toBe(200);
    expect(await ready.json()).toMatchObject({ database: 'up', redis: 'down' });
  });
});

describe('con PostgreSQL caído', () => {
  it('sigue viva, pero avisa de que no puede recibir tráfico', async () => {
    vi.stubEnv('DATABASE_URL', `postgres://u:p@${NOWHERE}/x_test`);
    server = await startApp();
    expect((await fetch(`${server.url}/health`)).status).toBe(200);
    const ready = await fetch(`${server.url}/health/ready`);
    expect(ready.status).toBe(503);
    expect(apiErrorSchema.parse(await ready.json()).error.code).toBe('SERVICE_UNAVAILABLE');
  });
});
