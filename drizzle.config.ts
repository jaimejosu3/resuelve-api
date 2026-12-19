import { defineConfig } from 'drizzle-kit';

// `generate` y `check` no se conectan a la base. Las migraciones se aplican con `pnpm db:migrate`.
export default defineConfig({
  dialect: 'postgresql',
  schema: './src/db/schema/*.ts',
  out: './drizzle',
  casing: 'snake_case',
});
