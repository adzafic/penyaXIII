# PLAN — Penya XIII

## 1. Objetivo
Que el admin pueda, cada viernes: ver el partido del calendario, marcar quién juega, generar dos equipos equilibrados, compartirlos por WhatsApp y, tras el partido, registrar el resultado para mejorar los siguientes repartos.

## 2. Usuarios y roles
| Rol | Puede |
|---|---|
| Admin | Gestionar jugadores, convocar, generar/editar equipos, compartir, registrar resultados, cancelar/crear partidos |
| Jugador | Ver calendario, convocatoria, equipos y resultados |

Auth con Supabase (magic link). El rol se guarda en `profiles.role`.

## 3. Funcionalidades (MVP)
### 3.1 Calendario
- Generar automáticamente los viernes de la temporada a las 20:30–21:30 (Europe/Madrid).
- Excluir festivos nacionales de España. Fuente: librería `date-holidays` (`ES`, solo nacionales) **o** tabla propia + cálculo de Pascua para Viernes Santo. Decisión abierta (ver §8).
- El admin puede cancelar un partido (motivo) o añadir uno extra.
- Vista mensual + lista de próximos partidos.

### 3.2 Jugadores
- Alta/baja/edición: nombre, alias, teléfono (opcional), valoración inicial (1–10), activo/inactivo.
- (Futuro) posición preferida / portero.

### 3.3 Convocatoria
- En cada partido, el admin marca los participantes (checklist de jugadores activos + invitados puntuales).
- Mínimo 10 para generar equipos; se avisa si hay menos.

### 3.4 Generación de equipos ("simulación")
- Entrada: convocados con su valoración actual.
- Salida: Equipo A y Equipo B, 5 titulares cada uno + cambios si >10.
- Algoritmo:
  1. Con ≤ ~16 jugadores, **búsqueda exhaustiva** de particiones (C(n, n/2) es pequeño) minimizando |suma A − suma B|.
  2. Desempate: penalizar repetir los mismos equipos de las últimas semanas; aleatoriedad con semilla entre soluciones equivalentes.
  3. Los cambios (>10) se reparten alternos para que cada equipo tenga ±1 jugador.
- El admin puede regenerar o mover jugadores manualmente antes de confirmar.
- Se guarda el reparto confirmado vinculado al partido.

### 3.5 Compartir por WhatsApp
- Botón "Compartir" que abre `https://wa.me/?text=<mensaje codificado>`; el admin elige el grupo.
- Mensaje con fecha, hora, Equipo A / Equipo B (con colores de peto si se definen) y cambios.
- Botón "Copiar texto" como alternativa.

### 3.6 Resultados
- Registrar goles A / goles B del partido confirmado.
- Actualizar valoraciones tipo **Elo por equipo**: expectativa según diferencia de medias; cada jugador recibe el delta de su equipo (factor K configurable, ponderado por diferencia de goles). Guardar histórico de valoraciones.
- Estadísticas básicas: partidos jugados, victorias, % por jugador.

## 4. Modelo de datos (borrador)
- `profiles` (id → auth.users, role)
- `players` (id, name, alias, phone, base_rating, current_rating, active)
- `matches` (id, starts_at, ends_at, status: scheduled|cancelled|played, cancel_reason)
- `match_participants` (match_id, player_id)
- `team_assignments` (match_id, player_id, team: A|B, is_sub, seed)
- `match_results` (match_id, goals_a, goals_b)
- `rating_history` (player_id, match_id, rating_before, rating_after)

RLS de Supabase: lectura para autenticados, escritura solo `admin`.

## 5. Pantallas
- `/` próximos partidos y último resultado
- `/calendario`
- `/partidos/[id]` detalle: convocados, equipos, resultado
- `/admin/jugadores`
- `/admin/partidos/[id]/convocatoria` → generar equipos → compartir
- `/admin/partidos/[id]/resultado`
- `/jugadores/[id]` estadísticas

## 6. Fases
1. **Setup**: Next.js + Tailwind + shadcn, Supabase, Drizzle, auth y roles, deploy en Vercel.
2. **Calendario**: lógica de viernes + festivos (con tests), tabla `matches`, vistas.
3. **Jugadores + convocatoria**.
4. **Generador de equipos** (lógica pura + tests) + UI de edición manual.
5. **WhatsApp**: formateo + enlace.
6. **Resultados + Elo + estadísticas**.
7. (Futuro) PWA, notificaciones, posiciones/porteros, festivos autonómicos/locales, que los jugadores se apunten solos.

## 7. Testing
- Unit (Vitest): festivos (incl. Viernes Santo de varios años), viernes generados, equilibrio de equipos, reparto de cambios, Elo, mensaje WhatsApp.
- E2E (Playwright): convocar → generar → compartir → registrar resultado.

## 8. Decisiones abiertas (para revisar)
- ¿Solo festivos nacionales, o también autonómicos/locales de nuestra ciudad?
- ¿Festivos con `date-holidays` o tabla mantenida a mano?
- ¿Los jugadores podrán apuntarse ellos mismos o solo el admin?
- ¿Hay petos/colores fijos para cada equipo?
- ¿Valoración inicial: la pone el admin o votación entre todos?
- ¿Qué hacer con invitados puntuales (valoración por defecto)?
