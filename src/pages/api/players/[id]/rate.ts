import type { APIRoute } from 'astro';
import { db } from '../../../../db';
import { players, playerRatings } from '../../../../db/schema';
import { eq, avg, count } from 'drizzle-orm';
import { ATTRIBUTE_KEYS, clampRating, type PlayerAttributeKey } from '../../../../utils/playerAttributes';

export const prerender = false;

type RatingRow = Record<PlayerAttributeKey, number>;

function parseRatings(body: unknown): RatingRow | null {
  if (!body || typeof body !== 'object') return null;
  const record = body as Record<string, unknown>;
  const ratings = {} as RatingRow;

  for (const key of ATTRIBUTE_KEYS) {
    const value = clampRating(record[key]);
    if (value === null) return null;
    ratings[key] = value;
  }

  return ratings;
}

export const POST: APIRoute = async ({ params, request }) => {
  const id = Number(params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return new Response(JSON.stringify({ error: 'ID de jugador inválido' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'JSON inválido' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const ratings = parseRatings(body);
  if (!ratings) {
    return new Response(
      JSON.stringify({ error: 'Atributos inválidos: se esperan enteros del 1 al 10' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } },
    );
  }

  try {
    const [player] = await db.select({ id: players.id }).from(players).where(eq(players.id, id)).limit(1);
    if (!player) {
      return new Response(JSON.stringify({ error: 'Jugador no encontrado' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    await db.insert(playerRatings).values({
      playerId: id,
      ...ratings,
    });

    const [agg] = await db
      .select({
        count: count(),
        shooting: avg(playerRatings.shooting),
        passing: avg(playerRatings.passing),
        stamina: avg(playerRatings.stamina),
        vision: avg(playerRatings.vision),
        positioning: avg(playerRatings.positioning),
        dribbling: avg(playerRatings.dribbling),
      })
      .from(playerRatings)
      .where(eq(playerRatings.playerId, id));

    const ratingCount = Number(agg?.count ?? 0);
    const averages: RatingRow = {
      shooting: Number(agg?.shooting ?? 0),
      passing: Number(agg?.passing ?? 0),
      stamina: Number(agg?.stamina ?? 0),
      vision: Number(agg?.vision ?? 0),
      positioning: Number(agg?.positioning ?? 0),
      dribbling: Number(agg?.dribbling ?? 0),
    };

    return new Response(
      JSON.stringify({
        ok: true,
        ratingCount,
        averages,
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } },
    );
  } catch (error) {
    console.error('Error guardando valoración:', error);
    return new Response(JSON.stringify({ error: 'Error interno al guardar la valoración' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
