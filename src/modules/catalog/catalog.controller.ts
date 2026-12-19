import { Controller, Get } from '@nestjs/common';
import type { CategoryListDto } from '@jaimejosu3/resuelve-contracts';
import { CatalogService } from './catalog.service.js';

/** Público: las apps lo muestran antes de iniciar sesión. */
@Controller('v1/catalog')
export class CatalogController {
  constructor(private readonly catalog: CatalogService) {}

  @Get('categories')
  listCategories(): Promise<CategoryListDto> {
    return this.catalog.listCategories();
  }
}
