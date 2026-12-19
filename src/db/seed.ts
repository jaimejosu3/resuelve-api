import { Redis } from 'ioredis';
import { loadEnv } from '../config/env.js';
import { cacheKeys } from '../infra/cache-keys.js';
import { createDb, createPool, type Db } from './client.js';
import { categories, type NewCategory } from './schema/index.js';

const initialCategories: Omit<NewCategory, 'sortOrder'>[] = [
  { id: 'fontaneria', name: 'Fontanería', priceFromCents: 35_000, description: 'Fugas, tuberías, sanitarios' },
  { id: 'electricidad', name: 'Electricidad', priceFromCents: 40_000, description: 'Cortos, breakers, instalaciones' },
  { id: 'cerrajeria', name: 'Cerrajería', priceFromCents: 30_000, description: 'Aperturas, chapas, copias' },
  { id: 'pintura', name: 'Pintura', priceFromCents: 80_000, description: 'Interiores, exteriores, retoques' },
  { id: 'aire', name: 'Aire acondicionado', priceFromCents: 60_000, description: 'Mantenimiento e instalación' },
  { id: 'electrodomesticos', name: 'Línea blanca', priceFromCents: 45_000, description: 'Lavadoras, refris, estufas' },
  { id: 'carpinteria', name: 'Carpintería', priceFromCents: 50_000, description: 'Puertas, muebles, closets' },
  { id: 'jardineria', name: 'Jardinería', priceFromCents: 40_000, description: 'Poda, grama, limpieza de patio' },
  { id: 'albanileria', name: 'Albañilería', priceFromCents: 70_000, description: 'Repellos, pisos, muros, grietas' },
];

/** Agrega las categorías que falten. No pisa las existentes: pueden haberse editado desde el panel. */
export const seedCategories = async (db: Db): Promise<number> => {
  const rows = initialCategories.map((category, index) => ({ ...category, sortOrder: (index + 1) * 10 }));
  const inserted = await db.insert(categories).values(rows).onConflictDoNothing().returning({ id: categories.id });
  return inserted.length;
};

if (import.meta.main) {
  const env = loadEnv();
  const pool = createPool(env.DATABASE_URL);
  const redis = new Redis(env.REDIS_URL, { maxRetriesPerRequest: 1 });
  try {
    const count = await seedCategories(createDb(pool));
    await redis.del(cacheKeys.categories());
    console.log(`Categorías agregadas: ${count}.`);
  } finally {
    redis.disconnect();
    await pool.end();
  }
}
