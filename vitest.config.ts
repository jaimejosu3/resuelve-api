import { defineConfig } from 'vitest/config';
import { testEnv } from './test/env.js';

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts', 'test/**/*.test.ts'],
    env: testEnv,
    globalSetup: ['test/global-setup.ts'],
    // Los archivos comparten la base de pruebas: de uno en uno no se pisan los datos.
    fileParallelism: false,
  },
});
