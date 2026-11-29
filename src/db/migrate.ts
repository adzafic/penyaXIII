import { client } from './index';

async function migrate() {
  console.log('🔄 Iniciando migración y limpieza de tablas en Neon...');

  try {
    // Limpieza de tablas previas para asegurar consistencia total
    await client.unsafe(`
      DROP TABLE IF EXISTS match_goals CASCADE;
      DROP TABLE IF EXISTS match_events CASCADE;
      DROP TABLE IF EXISTS match_attendance CASCADE;
      DROP TABLE IF EXISTS player_ratings CASCADE;
      DROP TABLE IF EXISTS matches CASCADE;
      DROP TABLE IF EXISTS players CASCADE;
    `);

    console.log('🧹 Tablas anteriores eliminadas.');

    // 1. Tabla players
    await client.unsafe(`
      CREATE TABLE players (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        nickname TEXT,
        dorsal INTEGER NOT NULL,
        position TEXT NOT NULL,
        photo_url TEXT,
        shooting INTEGER DEFAULT 5 NOT NULL,
        passing INTEGER DEFAULT 5 NOT NULL,
        stamina INTEGER DEFAULT 5 NOT NULL,
        vision INTEGER DEFAULT 5 NOT NULL,
        positioning INTEGER DEFAULT 5 NOT NULL,
        dribbling INTEGER DEFAULT 5 NOT NULL,
        is_active BOOLEAN DEFAULT true NOT NULL,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL
      );
    `);

    // 2. Tabla player_ratings (encuesta anónima)
    await client.unsafe(`
      CREATE TABLE player_ratings (
        id SERIAL PRIMARY KEY,
        player_id INTEGER NOT NULL REFERENCES players(id) ON DELETE CASCADE,
        shooting INTEGER NOT NULL,
        passing INTEGER NOT NULL,
        stamina INTEGER NOT NULL,
        vision INTEGER NOT NULL,
        positioning INTEGER NOT NULL,
        dribbling INTEGER NOT NULL,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL
      );
    `);

    // 3. Tabla matches (partidos Amarillo vs Azul los viernes)
    await client.unsafe(`
      CREATE TABLE matches (
        id SERIAL PRIMARY KEY,
        title TEXT DEFAULT 'Viernes de Fútbol' NOT NULL,
        match_date TIMESTAMPTZ NOT NULL,
        duration_minutes INTEGER DEFAULT 60 NOT NULL,
        location TEXT DEFAULT 'Campo Municipal' NOT NULL,
        status TEXT DEFAULT 'scheduled' NOT NULL,
        goals_yellow INTEGER DEFAULT 0 NOT NULL,
        goals_blue INTEGER DEFAULT 0 NOT NULL,
        plan_a JSONB,
        plan_b JSONB,
        notes TEXT,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL
      );
    `);

    // 4. Tabla match_attendance
    await client.unsafe(`
      CREATE TABLE match_attendance (
        id SERIAL PRIMARY KEY,
        match_id INTEGER NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
        player_id INTEGER NOT NULL REFERENCES players(id) ON DELETE CASCADE,
        status TEXT DEFAULT 'confirmed' NOT NULL,
        assigned_team TEXT,
        updated_at TIMESTAMP DEFAULT NOW() NOT NULL
      );
    `);

    // 5. Tabla match_goals
    await client.unsafe(`
      CREATE TABLE match_goals (
        id SERIAL PRIMARY KEY,
        match_id INTEGER NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
        player_id INTEGER NOT NULL REFERENCES players(id) ON DELETE CASCADE,
        team TEXT NOT NULL,
        goals INTEGER DEFAULT 1 NOT NULL,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL
      );
    `);

    console.log('✅ Esquema actualizado con éxito en Neon.');
  } catch (err) {
    console.error('❌ Error en la migración:', err);
    process.exit(1);
  } finally {
    await client.end();
  }
}

migrate();
