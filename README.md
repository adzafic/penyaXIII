# Penya XIII - Web Oficial

Web para el equipo de fútbol desarrollada con **Astro**, **React**, **Tailwind CSS**, **Drizzle ORM**, **Neon (PostgreSQL)** y **pnpm**.

---

## 🚀 Guía de Inicio Rápido para Desarrolladores


### 1. Clonar e instalar dependencias

```bash
git clone <url-del-repo>
cd penyaXIII
pnpm install
```


### 2. Configurar la Base de Datos con Neon

1. Copia el archivo de entorno:
   ```bash
   cp .env.example .env
   ```
4. Entra en tu consola de [Neon](https://console.neon.tech):
   - Si eres el creador: crea el proyecto (ej. `penya-xiii`).
   - Si eres un desarrollador invitado: crea o selecciona tu propia **rama** (_branch_, ej. `dev-tu-nombre`).
5. Copia la cadena de conexión (**Connection details**) y pégala en el `.env`:
   ```env
   DATABASE_URL="postgresql://usuario:password@ep-tu-rama.eu-central-1.aws.neon.tech/neondb?sslmode=require"
   ```
7. Aplica las tablas y siembra los datos de prueba iniciales:
   ```bash
   pnpm run db:push
   pnpm run db:seed
   ```

---

## 🛠️ Comandos Disponibles

| Comando                | Descripción                                                               |
| :--------------------- | :------------------------------------------------------------------------ |
| `pnpm run dev`         | Inicia el servidor local de desarrollo de Astro                           |
| `pnpm run build`       | Compila la web para producción                                            |
| `pnpm run db:push`     | Sincroniza el esquema TypeScript de Drizzle con tu rama de Neon           |
| `pnpm run db:generate` | Genera nuevos archivos de migración SQL en `/drizzle`                     |
| `pnpm run db:studio`   | Abre una interfaz visual en el navegador para explorar tus tablas y datos |
| `pnpm run db:seed`     | Rellena la base de datos con jugadores, partidos y convocatoria de prueba |

---

## 📁 Estructura del Proyecto

- `src/db/schema.ts` — Definición de tablas (`players`, `matches`, `match_attendance`, `match_events`).
- `src/db/index.ts` — Cliente de base de datos Drizzle + Neon/Postgres.
- `src/db/seed.ts` — Script para sembrar datos falsos.
- `src/components/` — Componentes interactivos de React (Astro Islands).
- `src/layouts/` — Plantillas base con Tailwind CSS.
- `src/pages/` — Rutas y vistas de Astro.
