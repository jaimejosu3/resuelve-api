import pg from 'pg';
import { runMigrations } from '../src/db/migrate.js';
import { testEnv } from './env.js';

/** Crea la base de pruebas si falta y la deja con las migraciones al día. */
export default async (): Promise<void> => {
  const url = new URL(testEnv.DATABASE_URL);
  const name = url.pathname.slice(1);
  if (!/^\w+_test$/.test(name)) throw new Error(`La base de pruebas debe terminar en _test: ${name}`);

  const adminUrl = new URL(url);
  adminUrl.pathname = '/postgres';
  const admin = new pg.Client({ connectionString: adminUrl.href });
  await admin.connect();
  try {
    const { rowCount } = await admin.query('select 1 from pg_database where datname = $1', [name]);
    if (!rowCount) await admin.query(`create database ${name}`);
  } finally {
    await admin.end();
  }
  await runMigrations(url.href);
};
