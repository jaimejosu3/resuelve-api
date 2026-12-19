import { sql } from 'drizzle-orm';
import { boolean, check, integer, pgTable, text, timestamp } from 'drizzle-orm/pg-core';

export const categories = pgTable(
  'categories',
  {
    /** Identificador legible, p. ej. `fontaneria`. Las apps lo usan para elegir el icono: no se cambia. */
    id: text().primaryKey(),
    name: text().notNull(),
    description: text().notNull(),
    priceFromCents: integer().notNull(),
    warrantyDays: integer().notNull().default(30),
    sortOrder: integer().notNull(),
    /** Una categoría con historial no se borra: se desactiva. */
    isActive: boolean().notNull().default(true),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    check('categories_id_format_ck', sql`${t.id} ~ '^[a-z][a-z0-9-]{1,39}$'`),
    check('categories_price_from_cents_ck', sql`${t.priceFromCents} >= 0`),
    check('categories_warranty_days_ck', sql`${t.warrantyDays} >= 0`),
  ],
);
export type Category = typeof categories.$inferSelect;
export type NewCategory = typeof categories.$inferInsert;
