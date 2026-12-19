# resuelve-api

API de Resuelve: NestJS, PostgreSQL con Drizzle y Redis. Los ajustes y contratos comunes se instalan desde los paquetes `@jaimejosu3/resuelve-*`, que se mantienen en el repo central `resuelve`.

## Empezar

Hace falta Node 24, Docker y un token `read:packages` en tu `~/.npmrc`.

```bash
pnpm install
cp .env.example .env
pnpm infra:up        # PostgreSQL en 5433 y Redis en 6380
pnpm build && pnpm db:migrate && pnpm db:seed
pnpm dev             # http://localhost:4000
```

| Ruta | Qué devuelve |
|---|---|
| `GET /health` | El proceso está vivo |
| `GET /health/ready` | Estado de PostgreSQL y Redis; 503 si falta la base |
| `GET /v1/catalog/categories` | Categorías activas, con precio en centavos |

`pnpm test` usa la base `resuelve_test`, que crea y migra sola. También: `pnpm typecheck` y `pnpm lint`.
