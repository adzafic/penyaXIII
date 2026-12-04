# CLAUDE.md — Penya XIII

App web para gestionar la Penya XIII (fútbol sala 5 vs 5 de los viernes): convocatoria, generación de equipos, compartir por WhatsApp, acta del partido, pichichi y valoración de jugadores.

Lee también `AGENTS.md` (servidor en segundo plano, Atomic Design y enlaces a la documentación de Astro).

## Stack
- **Astro 7** con `output: 'server'` y adaptador `@astrojs/vercel` (despliegue en Vercel; el build genera `.vercel/output/`)
- **React 19** para los componentes interactivos (islas, `client:load`)
- **Tailwind CSS 4** vía `@tailwindcss/vite` (estilos en `src/styles/global.css`)
- **Drizzle ORM** + driver `postgres` sobre **Neon** (PostgreSQL)
- **@dnd-kit/core** para arrastrar jugadores entre Voy / Duda / Baja
- TypeScript estricto (`astro/tsconfigs/strict`), alias `@/*` → `src/*`
- Gestor de paquetes: **pnpm** (nunca npm/npx; usar `pnpm exec` / `pnpm dlx`)

## Comandos
- `pnpm run dev`: servidor local en http://localhost:4321. Añade `--host` para abrirlo desde el móvil en la misma wifi. Para dejarlo en segundo plano, `pnpm exec astro dev --background`; se gestiona con `astro dev stop|status|logs`.
- `pnpm run build` (el adaptador de Vercel no soporta `astro preview`; en local usa `pnpm run dev`)
- `pnpm run db:push`: sincroniza `src/db/schema.ts` con la BD.
- `pnpm run db:generate`: genera migraciones SQL en `drizzle/`.
- `pnpm run db:studio`: explorador visual de las tablas.
- `pnpm run db:seed`: **borra** y vuelve a crear datos de prueba.
- Comprobación de tipos (no hay script): `pnpm dlx --package typescript tsc --noEmit -p .`

## Entorno
- `.env` en la raíz con `DATABASE_URL` (cadena de conexión de Neon). Plantilla en `.env.example`. El `.env` está en `.gitignore`: nunca se sube.
- La BD de Neon puede estar **compartida** entre desarrolladores. Cada uno debería usar su propia rama de Neon.
- **Antes de lanzar** `db:push`, `db:seed` o `src/db/migrate.ts` (este último hace `DROP TABLE` de todo), pregunta primero.

## Estructura
- `src/pages/`: rutas Astro (`index`, `partido`, `plantilla`, `pichichi`, `jugadores/[id]`).
- `src/pages/api/`: endpoints JSON (`export const prerender = false`):
  - `matches/next.ts`: crea el próximo partido de viernes.
  - `matches/[id]/attendance.ts`: guarda el estado de asistencia de un jugador.
  - `matches/[id]/close.ts`: cierra el acta (marcador y goleadores).
  - `players/[id]/rate.ts`: votación anónima de atributos.
- `src/components/`: Atomic Design (`atoms/`, `molecules/`, `organisms/`). Guía en `.agents/skills/atomic-design/SKILL.md`.
- `src/layouts/Layout.astro`: plantilla base.
- `src/db/`:
  - `schema.ts`: tablas `players`, `player_ratings`, `matches`, `match_attendance`, `match_goals`.
  - `index.ts`: cliente Drizzle.
  - `seed.ts` y `migrate.ts`.
- `src/utils/`:
  - `balance.ts`: reparto de equipos.
  - `date.ts`: próximo viernes 20:30.
  - `playerAttributes.ts`: atributos y su validación.

## Reglas de dominio
- Partido por defecto: **cada viernes 20:30–21:30 (Europe/Madrid)**. Por ahora no se excluyen festivos (pendiente, ver `PLAN.md`).
- Estados de partido: `scheduled` → `teams_ready` → `finished` (o `cancelled`). Solo se puede cambiar la asistencia con el partido en `scheduled` o `teams_ready`.
- Asistencia: `confirmed` (Voy), `doubtful` (Duda), `declined` (Baja). Al crear un partido, todos los jugadores activos entran en **Duda**.
- Equipos: **Amarillo vs Azul**, 5 vs 5 (1 portero + 4 de campo), con los confirmados.
  - `balanceFutsalTeams` reparte por posición (Portero, Cierre/Defensa, Ala/Centrocampista, Pívot/Delantero) y por la media de los 6 atributos.
  - Los 6 atributos son tiro, pase, resistencia, visión, colocación y regate.
- Atributos: valoración anónima de los compañeros (`player_ratings`). En `players` se guarda la media.
- Todavía no hay autenticación ni roles: cualquiera puede marcar asistencia y cerrar el acta.

## Convenciones
- Endpoints: validar el body a mano y responder JSON con `{ error }` y el código HTTP que toque (400/404/500), siguiendo `matches/[id]/close.ts`.
- En el cliente, actualización optimista con vuelta atrás si falla el `fetch` (ver `AttendanceManager.tsx`).
- Textos de la UI y mensajes de commit en español.
- No hacer commits ni push sin que se pida explícitamente.
