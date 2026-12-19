import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { setupApp } from './app.setup.js';

const app = await NestFactory.create(AppModule, { bufferLogs: true });
const env = setupApp(app);
await app.listen(env.PORT);
