import { Module } from '@nestjs/common';
import { LoggingModule } from './common/logging.module.js';
import { ConfigModule } from './config/config.module.js';
import { InfraModule } from './infra/infra.module.js';
import { CatalogModule } from './modules/catalog/catalog.module.js';
import { HealthModule } from './modules/health/health.module.js';

@Module({ imports: [ConfigModule, LoggingModule, InfraModule, HealthModule, CatalogModule] })
export class AppModule {}
