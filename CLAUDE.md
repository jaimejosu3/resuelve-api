@node_modules/@jaimejosu3/resuelve-agents/REGLAS.md

# resuelve-api

API de Resuelve en NestJS 12 (módulos ES: los imports relativos llevan `.js`). Las reglas comunes llegan del paquete `@jaimejosu3/resuelve-agents`; el plan, el modelo de datos y las decisiones están en `docs/PLAN-DESARROLLO.md` del repo central, `resuelve`.

Hoy solo tiene la base: configuración, errores, registros, salud y el catálogo de categorías. No hay autenticación.

## Estructura

```
src/config/    Variables de entorno validadas con Zod (token ENV)
src/common/    Formato de errores y registros
src/infra/     PostgreSQL, Redis y caché (tokens DB, PG_POOL, REDIS)
src/db/        Esquema de Drizzle, migraciones y semilla
src/modules/   Un módulo por dominio: controlador → servicio → repositorio
test/          Pruebas de la API completa contra PostgreSQL y Redis reales
```

## Convenciones

- **Contratos**: las respuestas usan los tipos de `@jaimejosu3/resuelve-contracts`. Si cambia una, primero se publica el contrato.
- **Errores**: `ApiErrorFilter` da a todos la forma de `apiErrorSchema`. Lanza excepciones de Nest o deja pasar el `ZodError`; el detalle de un 500 va al registro, nunca a la respuesta.
- **Migraciones**: editar `src/db/schema`, `pnpm db:generate --name=...`, leer el SQL, `pnpm build && pnpm db:migrate`. No se usa `drizzle-kit push`.
- **Esquema**: columnas en camelCase; `casing: 'snake_case'` está en el cliente y en `drizzle.config.ts`, y debe estar en los dos. No importes `src/db/schema/index.ts` desde otro archivo del esquema.
- **Caché**: siempre con `CacheService` y claves de `cache-keys.ts`; se invalida tras el commit. Si Redis cae, la API sigue con la base de datos. No se cachean saldos, pagos, permisos ni el estado de un servicio.
- **Conexiones de Redis**: la de `REDIS` es solo para caché (falla enseguida). BullMQ y Socket.IO necesitan las suyas.
- **Puertos**: PostgreSQL 5433 y Redis 6380, para no chocar con otros instalados.
