import type { APIRoute } from 'astro';
import { and, eq } from 'drizzle-orm';
import { db } from '../../../../db';
import { matchAttendance, matches } from '../../../../db/schema';

export const prerender = false;

type AttendanceStatus = 'confirmed' | 'doubtful' | 'declined';
const VALID_STATUSES: AttendanceStatus[] = ['confirmed', 'doubtful', 'declined'];
const OPEN_MATCH_STATUSES = ['scheduled', 'teams_ready'];

function parseBody(body: unknown): { playerId: number; status: AttendanceStatus } | null {
  if (!body || typeof body !== 'object') return null;
  const b = body as Record<string, unknown>;
  const playerId = Number(b.playerId);
  if (!Number.isInteger(playerId) || playerId <= 0) return null;
  if (!VALID_STATUSES.includes(b.status as AttendanceStatus)) return null;
  return { playerId, status: b.status as AttendanceStatus };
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
    return new Response(JSON.stringify({ error: 'Datos de asistencia inválidos' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const { playerId, status } = parsed;

  try {
    const [match] = await db.select().from(matches).where(eq(matches.id, matchId)).limit(1);
    if (!match) {
      return new Response(JSON.stringify({ error: 'Partido no encontrado' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    if (!OPEN_MATCH_STATUSES.includes(match.status)) {
      return new Response(JSON.stringify({ error: 'La convocatoria de este partido ya está cerrada' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // No hay índice único (match_id, player_id): actualizar si existe, si no insertar
    const updated = await db
      .update(matchAttendance)
      .set({ status, updatedAt: new Date() })
      .where(and(eq(matchAttendance.matchId, matchId), eq(matchAttendance.playerId, playerId)))
      .returning({ id: matchAttendance.id });

    if (updated.length === 0) {
      await db.insert(matchAttendance).values({ matchId, playerId, status });
    }

    return new Response(JSON.stringify({ ok: true, attendance: { matchId, playerId, status } }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error guardando asistencia:', error);
    return new Response(JSON.stringify({ error: 'Error interno al guardar la asistencia' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
