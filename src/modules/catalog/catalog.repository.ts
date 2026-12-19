import { Inject, Injectable } from '@nestjs/common';
import type { CategoryDto } from '@jaimejosu3/resuelve-contracts';
import { asc, eq } from 'drizzle-orm';
import type { Db } from '../../db/client.js';
import { categories } from '../../db/schema/index.js';
import { DB } from '../../infra/tokens.js';

@Injectable()
export class CatalogRepository {
  constructor(@Inject(DB) private readonly db: Db) {}

  findActiveCategories(): Promise<CategoryDto[]> {
    return this.db
      .select({
        id: categories.id,
        name: categories.name,
        description: categories.description,
        priceFromCents: categories.priceFromCents,
        warrantyDays: categories.warrantyDays,
      })
      .from(categories)
      .where(eq(categories.isActive, true))
      .orderBy(asc(categories.sortOrder), asc(categories.id));
  }
}
