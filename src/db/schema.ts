import { pgTable, serial, text, integer, boolean, timestamp } from 'drizzle-orm/pg-core';

export const players = pgTable('players', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  nickname: text('nickname'),
  dorsal: integer('dorsal').notNull(),
  position: text('position').notNull(), // 'Portero', 'Defensa', 'Centrocampista', 'Delantero'
  photoUrl: text('photo_url'),
  isActive: boolean('is_active').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const matches = pgTable('matches', {
  id: serial('id').primaryKey(),
  opponent: text('opponent').notNull(),
  matchDate: timestamp('match_date', { withTimezone: true }).notNull(),
  location: text('location').notNull(),
  isHome: boolean('is_home').default(true).notNull(),
  status: text('status').default('scheduled').notNull(), // 'scheduled', 'finished', 'cancelled'
  goalsTeam: integer('goals_team').default(0).notNull(),
  goalsOpponent: integer('goals_opponent').default(0).notNull(),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const matchAttendance = pgTable('match_attendance', {
  id: serial('id').primaryKey(),
  matchId: integer('match_id').references(() => matches.id, { onDelete: 'cascade' }).notNull(),
  playerId: integer('player_id').references(() => players.id, { onDelete: 'cascade' }).notNull(),
  status: text('status').default('confirmed').notNull(), // 'confirmed', 'declined', 'doubtful'
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const matchEvents = pgTable('match_events', {
  id: serial('id').primaryKey(),
  matchId: integer('match_id').references(() => matches.id, { onDelete: 'cascade' }).notNull(),
  playerId: integer('player_id').references(() => players.id, { onDelete: 'cascade' }).notNull(),
  eventType: text('event_type').notNull(), // 'goal', 'assist', 'yellow_card', 'red_card', 'mvp'
  minute: integer('minute'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export type Player = typeof players.$inferSelect;
export type NewPlayer = typeof players.$inferInsert;
export type Match = typeof matches.$inferSelect;
export type NewMatch = typeof matches.$inferInsert;
