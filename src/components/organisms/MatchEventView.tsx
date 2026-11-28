import React, { useState, useMemo } from 'react';
import { AttendanceManager, type PlayerAttendanceItem } from './AttendanceManager';
import { TeamSimulator } from './TeamSimulator';
import { PostMatchActa } from './PostMatchActa';
import { balanceFutsalTeams } from '../../utils/balance';

export interface MatchEventViewProps {
  matchId: number;
  matchTitle: string;
  matchDate: string;
  location: string;
  status: string;
  initialPlayers: PlayerAttendanceItem[];
  goalsYellow?: number;
  goalsBlue?: number;
}

export const MatchEventView: React.FC<MatchEventViewProps> = ({
  matchId,
  matchTitle,
  matchDate,
  location,
  status,
  initialPlayers,
  goalsYellow = 0,
  goalsBlue = 0,
}) => {
  const [players, setPlayers] = useState<PlayerAttendanceItem[]>(initialPlayers);
  const [activeTab, setActiveTab] = useState<'attendance' | 'simulator' | 'acta'>('attendance');
  const [matchStatus, setMatchStatus] = useState(status);
  const [creatingNext, setCreatingNext] = useState(false);
  const [nextError, setNextError] = useState<string | null>(null);

  const confirmedPlayers = useMemo(
    () => players.filter((p) => p.status === 'confirmed'),
    [players]
  );

  // Calcular equipos balanceados para Fútbol Sala
  const balancedTeams = useMemo(
    () => balanceFutsalTeams(confirmedPlayers),
    [confirmedPlayers]
  );

  const handleSaveActa = async (data: {
    goalsYellow: number;
    goalsBlue: number;
    scorers: { playerId: number; team: 'yellow' | 'blue'; goals: number }[];
  }) => {
    const res = await fetch(`/api/matches/${matchId}/close`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const payload = await res.json().catch(() => null);
    if (!res.ok) {
      throw new Error(payload?.error || 'No se pudo guardar el acta');
    }
    setMatchStatus('finished');
  };

  const handleCreateNextMatch = async () => {
    setNextError(null);
    setCreatingNext(true);
    try {
      const res = await fetch('/api/matches/next', { method: 'POST' });
      const payload = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(payload?.error || 'No se pudo crear el próximo partido');
      }
      window.location.assign('/partido');
    } catch (err) {
      setNextError(err instanceof Error ? err.message : 'Error creando el próximo partido');
      setCreatingNext(false);
    }
  };

  if (matchStatus === 'finished') {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 sm:p-10 text-center shadow-xl">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center text-2xl mb-4">
          ✓
        </div>
        <h2 className="text-2xl font-black text-white mb-2">Acta cerrada</h2>
        <p className="text-sm text-slate-400 max-w-xl mx-auto mb-6">
          El partido ya está guardado en el histórico. Crea el próximo evento para abrir la convocatoria del siguiente viernes.
        </p>
        <button
          type="button"
          onClick={handleCreateNextMatch}
          disabled={creatingNext}
          className="px-6 py-3 rounded-2xl bg-emerald-500 text-slate-950 font-black text-sm shadow-xl shadow-emerald-500/20 hover:bg-emerald-400 disabled:opacity-60 disabled:cursor-not-allowed transition cursor-pointer"
        >
          {creatingNext ? 'Creando...' : '📅 Crear próximo partido'}
        </button>
        {nextError && (
          <div className="mt-4 text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2 inline-block">
            {nextError}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Selector de Sección del Evento */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-2 rounded-2xl">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('attendance')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
              activeTab === 'attendance'
                ? 'bg-emerald-500 text-slate-950 font-black shadow-lg shadow-emerald-500/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <span>📋</span> Convocatoria ({confirmedPlayers.length} Confirmados)
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('simulator')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
              activeTab === 'simulator'
                ? 'bg-emerald-500 text-slate-950 font-black shadow-lg shadow-emerald-500/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <span>⚖️</span> Simulador Equipos (Plan A & B)
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('acta')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
              activeTab === 'acta'
                ? 'bg-emerald-500 text-slate-950 font-black shadow-lg shadow-emerald-500/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <span>⚽</span> Acta y Goles por Camiseta
          </button>
        </div>

        <div className="px-3 text-xs text-slate-400 hidden sm:block">
          Fútbol Sala 5 vs 5 (Viernes 20:30h - 21:30h)
        </div>
      </div>

      {/* Contenido según pestaña activa */}
      {activeTab === 'attendance' && (
        <div className="space-y-8">
          <AttendanceManager
            matchId={matchId}
            matchTitle={matchTitle}
            matchDate={matchDate}
            location={location}
            initialPlayers={players}
            onAttendanceChange={setPlayers}
          />
          <div className="text-center">
            <button
              type="button"
              onClick={() => setActiveTab('simulator')}
              className="px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-400 to-emerald-400 text-slate-950 font-black text-sm shadow-xl hover:scale-105 transition cursor-pointer"
            >
              ➡️ Pasar a Simular Equipos con los {confirmedPlayers.length} confirmados
            </button>
          </div>
        </div>
      )}

      {activeTab === 'simulator' && (
        <div className="space-y-8">
          <TeamSimulator
            confirmedPlayers={confirmedPlayers}
            matchTitle={matchTitle}
            matchDate={matchDate}
            location={location}
          />
        </div>
      )}

      {activeTab === 'acta' && (
        <div className="space-y-8">
          <PostMatchActa
            matchId={matchId}
            matchTitle={matchTitle}
            matchStatus={matchStatus}
            yellowPlayers={balancedTeams.yellow}
            bluePlayers={balancedTeams.blue}
            allConfirmedPlayers={confirmedPlayers}
            initialGoalsYellow={goalsYellow}
            initialGoalsBlue={goalsBlue}
            onSaveActa={handleSaveActa}
            onCreateNextMatch={handleCreateNextMatch}
          />
        </div>
      )}
    </div>
  );
};
