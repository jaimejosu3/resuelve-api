import type { INestApplication } from '@nestjs/common';
import helmet from 'helmet';
import { Logger } from 'nestjs-pino';
import { ApiErrorFilter } from './common/api-error.filter.js';
import { ENV, type Env } from './config/env.js';

/** Lo que comparten el arranque real y las pruebas. */
export const setupApp = (app: INestApplication): Env => {
  const env = app.get<Env>(ENV);
  app.useLogger(app.get(Logger));
  app.use(helmet());
  app.enableCors({ origin: env.CORS_ORIGINS, credentials: true });
  app.useGlobalFilters(new ApiErrorFilter());
  app.enableShutdownHooks();
  return env;
};
