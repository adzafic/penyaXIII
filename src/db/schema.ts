import { pgTable, serial, text, integer, boolean, timestamp, jsonb } from 'drizzle-orm/pg-core';

export const players = pgTable('players', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  nickname: text('nickname'),
  dorsal: integer('dorsal').notNull(),
  position: text('position').notNull(), // 'Portero', 'Defensa', 'Centrocampista', 'Delantero'
  photoUrl: text('photo_url'),
  
  // Estadísticas del jugador (escala 1 a 10)
  shooting: integer('shooting').default(5).notNull(), // Chute
  passing: integer('passing').default(5).notNull(),   // Pase
  stamina: integer('stamina').default(5).notNull(),   // Resistencia
  vision: integer('vision').default(5).notNull(),     // Visión de juego
  positioning: integer('positioning').default(5).notNull(), // Posicionamiento en el campo
  dribbling: integer('dribbling').default(5).notNull(),     // Regateador

  isActive: boolean('is_active').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Calificaciones anónimas entre compañeros (para sacar la media)
export const playerRatings = pgTable('player_ratings', {
  id: serial('id').primaryKey(),
  playerId: integer('player_id').references(() => players.id, { onDelete: 'cascade' }).notNull(),
  shooting: integer('shooting').notNull(),
  passing: integer('passing').notNull(),
  stamina: integer('stamina').notNull(),
  vision: integer('vision').notNull(),
  positioning: integer('positioning').notNull(),
  dribbling: integer('dribbling').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Partidos semanales (Amarillo vs Azul)
export const matches = pgTable('matches', {
  id: serial('id').primaryKey(),
  title: text('title').default('Viernes de Fútbol').notNull(),
  matchDate: timestamp('match_date', { withTimezone: true }).notNull(), // Viernes a las 20:30
  durationMinutes: integer('duration_minutes').default(60).notNull(),   // 1 hora
  location: text('location').default('Campo Municipal').notNull(),
  status: text('status').default('scheduled').notNull(), // 'scheduled', 'teams_ready', 'finished', 'cancelled'
  
  // Resultado final
  goalsYellow: integer('goals_yellow').default(0).notNull(),
  goalsBlue: integer('goals_blue').default(0).notNull(),

  // Simulaciones guardadas: { yellow: number[], blue: number[] }
  planA: jsonb('plan_a').$type<{ yellow: number[]; blue: number[] }>(),
  planB: jsonb('plan_b').$type<{ yellow: number[]; blue: number[] }>(),

  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Asistencia a la convocatoria
export const matchAttendance = pgTable('match_attendance', {
  id: serial('id').primaryKey(),
  matchId: integer('match_id').references(() => matches.id, { onDelete: 'cascade' }).notNull(),
  playerId: integer('player_id').references(() => players.id, { onDelete: 'cascade' }).notNull(),
  status: text('status').default('confirmed').notNull(), // 'confirmed', 'declined', 'doubtful'
  assignedTeam: text('assigned_team'), // 'yellow', 'blue' (equipo asignado en el partido)
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Goles anotados en el partido (para pichichi e histórico)
export const matchGoals = pgTable('match_goals', {
  id: serial('id').primaryKey(),
  matchId: integer('match_id').references(() => matches.id, { onDelete: 'cascade' }).notNull(),
  playerId: integer('player_id').references(() => players.id, { onDelete: 'cascade' }).notNull(),
  team: text('team').notNull(), // 'yellow', 'blue'
  goals: integer('goals').default(1).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export type Player = typeof players.$inferSelect;
export type NewPlayer = typeof players.$inferInsert;
export type Match = typeof matches.$inferSelect;
export type NewMatch = typeof matches.$inferInsert;
export type MatchAttendance = typeof matchAttendance.$inferSelect;
export type MatchGoal = typeof matchGoals.$inferSelect;
