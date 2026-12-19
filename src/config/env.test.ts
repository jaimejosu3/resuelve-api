import { describe, expect, it } from 'vitest';
import { loadEnv } from './env.js';

const valid = { DATABASE_URL: 'postgres://u:secreto@localhost/db', REDIS_URL: 'redis://localhost:6379' };

describe('loadEnv', () => {
  it('aplica los valores por defecto y separa los orígenes', () => {
    const env = loadEnv({ ...valid, CORS_ORIGINS: 'http://a.test, http://b.test,' });
    expect(env.PORT).toBe(4000);
    expect(env.CORS_ORIGINS).toEqual(['http://a.test', 'http://b.test']);
  });

  it('nombra lo que falta', () => {
    expect(() => loadEnv({})).toThrow(/DATABASE_URL[\s\S]*REDIS_URL/);
  });

  it('no revela los valores en el error', () => {
    const message = (() => {
      try {
        loadEnv({ ...valid, DATABASE_URL: 'mysql://u:secreto@localhost/db' });
        return '';
      } catch (err) {
        return String(err);
      }
    })();
    expect(message).toContain('DATABASE_URL');
    expect(message).not.toContain('secreto');
  });
});
