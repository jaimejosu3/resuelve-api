/** Entorno de pruebas: una base y un índice de Redis propios, nunca los de desarrollo. */
export const testEnv = {
  NODE_ENV: 'test',
  LOG_LEVEL: 'silent',
  DATABASE_URL: process.env.TEST_DATABASE_URL ?? 'postgres://resuelve:resuelve@127.0.0.1:5433/resuelve_test',
  REDIS_URL: process.env.TEST_REDIS_URL ?? 'redis://127.0.0.1:6380/1',
  CORS_ORIGINS: 'http://localhost:3000',
};
