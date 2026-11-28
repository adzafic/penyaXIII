import type { APIRoute } from 'astro';
import { and, eq, inArray } from 'drizzle-orm';
import { db } from '../../../../db';
import { matchGoals, matches } from '../../../../db/schema';

export const prerender = false;

type ScorerInput = { playerId: number; team: 'yellow' | 'blue'; goals: number };

function parseBody(body: unknown): { goalsYellow: number; goalsBlue: number; scorers: ScorerInput[] } | null {
  if (!body || typeof body !== 'object') return null;
  const b = body as Record<string, unknown>;
  const goalsYellow = Number(b.goalsYellow);
  const goalsBlue = Number(b.goalsBlue);
  if (!Number.isInteger(goalsYellow) || goalsYellow < 0) return null;
  if (!Number.isInteger(goalsBlue) || goalsBlue < 0) return null;
  if (!Array.isArray(b.scorers)) return null;

  const scorers: ScorerInput[] = [];
  for (const s of b.scorers) {
    if (!s || typeof s !== 'object') return null;
    const r = s as Record<string, unknown>;
    const playerId = Number(r.playerId);
    const goals = Number(r.goals);
    const team = r.team;
    if (!Number.isInteger(playerId) || playerId <= 0) return null;
    if (!Number.isInteger(goals) || goals <= 0) return null;
    if (team !== 'yellow' && team !== 'blue') return null;
    scorers.push({ playerId, team, goals });
  }
  return { goalsYellow, goalsBlue, scorers };
}

export const POST: APIRoute = async ({ params, request }) => {
  const matchId = Number(params.id);
  if (!Number.isInteger(matchId) || matchId <= 0) {
    return new Response(JSON.stringify({ error: 'ID de partido inválido' }), {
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

  const parsed = parseBody(body);
  if (!parsed) {
    return new Response(JSON.stringify({ error: 'Datos de acta inválidos' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const { goalsYellow, goalsBlue, scorers } = parsed;
  const yellowSum = scorers.filter((s) => s.team === 'yellow').reduce((sum, s) => sum + s.goals, 0);
  const blueSum = scorers.filter((s) => s.team === 'blue').reduce((sum, s) => sum + s.goals, 0);
  if (yellowSum !== goalsYellow || blueSum !== goalsBlue) {
    return new Response(
      JSON.stringify({ error: 'La suma de goles por jugador no coincide con el marcador' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } },
    );
  }

  try {
    const [match] = await db.select().from(matches).where(eq(matches.id, matchId)).limit(1);
    if (!match) {
      return new Response(JSON.stringify({ error: 'Partido no encontrado' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    await db.transaction(async (tx) => {
      await tx.delete(matchGoals).where(eq(matchGoals.matchId, matchId));
      if (scorers.length > 0) {
        await tx.insert(matchGoals).values(
          scorers.map((s) => ({
            matchId,
            playerId: s.playerId,
            team: s.team,
            goals: s.goals,
          })),
        );
      }
      await tx
        .update(matches)
        .set({
          goalsYellow,
          goalsBlue,
          status: 'finished',
        })
        .where(eq(matches.id, matchId));
    });

    return new Response(
      JSON.stringify({
        ok: true,
        match: { id: matchId, status: 'finished', goalsYellow, goalsBlue },
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } },
    );
  } catch (error) {
    console.error('Error cerrando acta:', error);
    return new Response(JSON.stringify({ error: 'Error interno al guardar el acta' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
