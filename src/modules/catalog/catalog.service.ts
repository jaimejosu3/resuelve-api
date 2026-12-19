import { Injectable } from '@nestjs/common';
import { categoryListSchema, type CategoryListDto } from '@jaimejosu3/resuelve-contracts';
import { cacheKeys } from '../../infra/cache-keys.js';
import { CacheService } from '../../infra/cache.service.js';
import { CatalogRepository } from './catalog.repository.js';

const CATEGORIES_TTL_SECONDS = 60 * 60;

@Injectable()
export class CatalogService {
  constructor(
    private readonly repository: CatalogRepository,
    private readonly cache: CacheService,
  ) {}

  /** Quien modifique categorías debe invalidar `cacheKeys.categories()` tras el commit. */
  listCategories(): Promise<CategoryListDto> {
    return this.cache.getOrLoad(cacheKeys.categories(), CATEGORIES_TTL_SECONDS, categoryListSchema, async () => ({
      currency: 'HNL',
      categories: await this.repository.findActiveCategories(),
    }));
  }
}
