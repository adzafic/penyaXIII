# CLAUDE.md — Penya XIII

App web para gestionar la Penya XIII (fútbol 5v5 de los viernes).

## Stack
- Next.js (App Router) + TypeScript estricto
- Supabase: Postgres + Auth (magic link / email) — hosting en Vercel
- ORM: Drizzle (migraciones en `drizzle/`)
- UI: Tailwind CSS + shadcn/ui
- Tests: Vitest (lógica pura) + Playwright (flujos clave)
- Gestor de paquetes: **pnpm** (nunca npm/npx; usar `pnpm exec` / `pnpm dlx`)

## Comandos
- `pnpm dev` — servidor local
- `pnpm build` / `pnpm start`
- `pnpm test` — Vitest
- `pnpm test:e2e` — Playwright
- `pnpm lint` / `pnpm typecheck`
- `pnpm db:generate` / `pnpm db:migrate` — Drizzle

## Estructura
- `src/app/` — rutas (App Router). `(admin)/` para pantallas de administrador.
- `src/lib/calendar/` — generación de viernes y festivos (lógica pura, testeada)
- `src/lib/teams/` — algoritmo de generación de equipos (lógica pura, testeada)
- `src/lib/rating/` — actualización de valoraciones tras resultados
- `src/lib/whatsapp/` — formateo del mensaje y enlace `wa.me`
- `src/db/` — esquema Drizzle y cliente
- `src/server/` — server actions / acceso a datos

## Reglas de dominio
- Partido por defecto: **cada viernes 20:30–21:30 (Europe/Madrid)**.
- Se excluyen **festivos nacionales de España** (incluido Viernes Santo, móvil). El admin puede además cancelar o crear partidos manualmente.
- Siempre **2 equipos, 5v5**. Si hay >10 convocados, los sobrantes se reparten como **cambios** de forma equilibrada entre ambos equipos (máx. diferencia de 1).
- Solo el rol `admin` convoca, genera equipos, edita y registra resultados. Los jugadores solo consultan.
- La generación de equipos debe ser **determinista con semilla** (reproducible) y permitir "regenerar".

## Convenciones
- Lógica de negocio en funciones puras dentro de `src/lib/`, sin dependencias de Next ni BD → tests unitarios obligatorios.
- Fechas: guardar en UTC, mostrar en `Europe/Madrid`. Usar `date-fns` + `date-fns-tz`.
- Validación de entrada con Zod en server actions.
- Textos de la UI en español.
- No hacer commits ni push sin que se pida explícitamente.
