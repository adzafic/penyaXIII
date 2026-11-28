import type { APIRoute } from 'astro';
import { asc, eq, inArray } from 'drizzle-orm';
import { db } from '../../../db';
import { matchAttendance, matches, players } from '../../../db/schema';
import { getNextFriday2030 } from '../../../utils/date';

export const prerender = false;

export const POST: APIRoute = async () => {
  try {
    const openMatches = await db
      .select()
      .from(matches)
      .where(inArray(matches.status, ['scheduled', 'teams_ready']))
      .orderBy(asc(matches.matchDate));

    if (openMatches.length > 0) {
      const existing = openMatches[0];
      return new Response(
        JSON.stringify({
          ok: true,
          alreadyExists: true,
          match: {
            id: existing.id,
            matchDate: existing.matchDate,
            status: existing.status,
            title: existing.title,
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    }

    const nextFriday = getNextFriday2030(new Date());

    const [created] = await db
      .insert(matches)
      .values({
        title: 'Fútbol Sala Peña XIII (5 vs 5)',
        matchDate: nextFriday,
        durationMinutes: 60,
        location: 'Pabellón Polideportivo, Pista 1',
        status: 'scheduled',
        goalsYellow: 0,
        goalsBlue: 0,
      })
      .returning();

    const activePlayers = await db
      .select({ id: players.id })
      .from(players)
      .where(eq(players.isActive, true));

    if (activePlayers.length > 0) {
      await db.insert(matchAttendance).values(
        activePlayers.map((p) => ({
          matchId: created.id,
          playerId: p.id,
          status: 'confirmed',
        })),
      );
    }

    return new Response(
      JSON.stringify({
        ok: true,
        alreadyExists: false,
        match: {
          id: created.id,
          matchDate: created.matchDate,
          status: created.status,
          title: created.title,
        },
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } },
    );
  } catch (error) {
    console.error('Error creando próximo partido:', error);
    return new Response(JSON.stringify({ error: 'Error interno al crear el próximo partido' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
