import { apiErrorSchema, categoryListSchema } from '@jaimejosu3/resuelve-contracts';
import { eq, sql } from 'drizzle-orm';
import type { Redis } from 'ioredis';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { Db } from '../src/db/client.js';
import { categories } from '../src/db/schema/index.js';
import { seedCategories } from '../src/db/seed.js';
import { cacheKeys } from '../src/infra/cache-keys.js';
import { CacheService } from '../src/infra/cache.service.js';
import { DB, REDIS } from '../src/infra/tokens.js';
import { startApp, type TestApp } from './app.js';

let server: TestApp;
let db: Db;
let redis: Redis;

const fetchCategories = async () => {
  const response = await fetch(`${server.url}/v1/catalog/categories`);
  expect(response.status).toBe(200);
  return categoryListSchema.parse(await response.json()).categories;
};

beforeAll(async () => {
  server = await startApp();
  db = server.app.get<Db>(DB);
  redis = server.app.get<Redis>(REDIS);
  if (redis.status !== 'ready') await new Promise((resolve) => redis.once('ready', resolve));
});
afterAll(() => server.close());

beforeEach(async () => {
  await db.delete(categories);
  await redis.del(cacheKeys.categories());
  await seedCategories(db);
});

describe('GET /v1/catalog/categories', () => {
  it('devuelve las 9 categorías en orden, con el precio en centavos', async () => {
    const list = await fetchCategories();
    expect(list).toHaveLength(9);
    expect(list[0]).toEqual({
      id: 'fontaneria',
      name: 'Fontanería',
      description: 'Fugas, tuberías, sanitarios',
      priceFromCents: 35_000,
      warrantyDays: 30,
    });
    expect(list.at(-1)?.id).toBe('albanileria');
  });

  it('no muestra las desactivadas', async () => {
    await db.update(categories).set({ isActive: false }).where(eq(categories.id, 'pintura'));
    expect((await fetchCategories()).map((c) => c.id)).not.toContain('pintura');
  });

  it('sirve de la caché hasta que se invalida', async () => {
    await fetchCategories();
    expect(await redis.ttl(cacheKeys.categories())).toBeGreaterThan(0);

    await db.update(categories).set({ name: 'Plomería' }).where(eq(categories.id, 'fontaneria'));
    expect((await fetchCategories())[0]?.name).toBe('Fontanería');

    await server.app.get(CacheService).invalidate(cacheKeys.categories());
    expect((await fetchCategories())[0]?.name).toBe('Plomería');
  });

  it('ignora un valor de caché con otra forma', async () => {
    await redis.set(cacheKeys.categories(), '{"viejo":true}', 'EX', 60);
    expect(await fetchCategories()).toHaveLength(9);
  });
});

describe('tabla categories', () => {
  it('la semilla se puede repetir sin pisar cambios', async () => {
    await db.update(categories).set({ priceFromCents: 99_900 }).where(eq(categories.id, 'aire'));
    expect(await seedCategories(db)).toBe(0);
    const [aire] = await db.select().from(categories).where(eq(categories.id, 'aire'));
    expect(aire?.priceFromCents).toBe(99_900);
  });

  it('la base rechaza precios negativos e identificadores no válidos', async () => {
    const row = { id: 'prueba', name: 'Prueba', description: '', priceFromCents: 0, sortOrder: 1 };
    const rejects = (values: typeof row, constraint: string) =>
      expect(db.insert(categories).values(values)).rejects.toMatchObject({ cause: { constraint } });
    await rejects({ ...row, priceFromCents: -1 }, 'categories_price_from_cents_ck');
    await rejects({ ...row, id: 'Con Espacios' }, 'categories_id_format_ck');
  });
});

describe('errores', () => {
  it('una ruta inexistente responde con el formato común y el id de la petición', async () => {
    const response = await fetch(`${server.url}/v1/no-existe`, { headers: { 'x-request-id': 'prueba-1234' } });
    expect(response.status).toBe(404);
    const { error } = apiErrorSchema.parse(await response.json());
    expect(error).toMatchObject({ code: 'NOT_FOUND', requestId: 'prueba-1234' });
    expect(response.headers.get('x-request-id')).toBe('prueba-1234');
  });

  it('un JSON mal formado es un 400, no un 500', async () => {
    const response = await fetch(`${server.url}/v1/no-existe`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '{mal',
    });
    expect(response.status).toBe(400);
    expect(apiErrorSchema.parse(await response.json()).error.code).toBe('BAD_REQUEST');
  });

  it('un fallo interno no revela el detalle', async () => {
    await db.execute(sql`alter table categories rename to categories_oculta`);
    try {
      const response = await fetch(`${server.url}/v1/catalog/categories`);
      expect(response.status).toBe(500);
      const text = await response.text();
      expect(apiErrorSchema.parse(JSON.parse(text)).error.code).toBe('INTERNAL');
      expect(text).not.toMatch(/categories|select/i);
    } finally {
      await db.execute(sql`alter table categories_oculta rename to categories`);
    }
  });
});

describe('GET /health', () => {
  it('informa de las dependencias', async () => {
    expect(await (await fetch(`${server.url}/health`)).json()).toEqual({ status: 'ok' });
    expect(await (await fetch(`${server.url}/health/ready`)).json()).toEqual({ status: 'ok', database: 'up', redis: 'up' });
  });
});
