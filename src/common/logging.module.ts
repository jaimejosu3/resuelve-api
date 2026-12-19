import { randomUUID } from 'node:crypto';
import { LoggerModule } from 'nestjs-pino';
import { ENV, type Env } from '../config/env.js';

const REQUEST_ID = /^[\w-]{8,64}$/;

export const LoggingModule = LoggerModule.forRootAsync({
  inject: [ENV],
  useFactory: (env: Env) => ({
    pinoHttp: {
      level: env.LOG_LEVEL,
      redact: ['req.headers.authorization', 'req.headers.cookie', 'res.headers["set-cookie"]'],
      ...(env.NODE_ENV === 'development' ? { transport: { target: 'pino-pretty' } } : {}),
      autoLogging: { ignore: (req) => req.url?.startsWith('/health') ?? false },
      genReqId: (req, res) => {
        const received = req.headers['x-request-id'];
        const id = typeof received === 'string' && REQUEST_ID.test(received) ? received : randomUUID();
        res.setHeader('x-request-id', id);
        return id;
      },
    },
  }),
});
