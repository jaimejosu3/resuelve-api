import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import * as schema from './schema/index.js';

export type Db = NodePgDatabase<typeof schema>;

export const createPool = (connectionString: string): pg.Pool =>
  new pg.Pool({ connectionString, max: 10, connectionTimeoutMillis: 5_000, statement_timeout: 15_000 });

export const createDb = (pool: pg.Pool): Db => drizzle(pool, { schema, casing: 'snake_case' });
