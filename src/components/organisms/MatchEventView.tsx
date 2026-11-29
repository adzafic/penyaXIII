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
      {/* Selector de Sección del Evento: 3 pasos */}
      <div className="mx-auto grid w-fit max-w-full grid-cols-3 gap-1 rounded-2xl border border-slate-800 bg-slate-900 p-1.5 sm:mx-0 sm:flex sm:w-fit sm:items-center sm:gap-2 sm:p-2">
        <div className="contents sm:flex sm:items-center sm:gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('attendance')}
            aria-current={activeTab === 'attendance' ? 'step' : undefined}
            className={`flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-center transition cursor-pointer sm:flex-row sm:justify-start sm:gap-2.5 sm:px-3 sm:py-2.5 ${
              activeTab === 'attendance'
                ? 'bg-emerald-500 font-black text-slate-950 shadow-lg shadow-emerald-500/20'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[11px] font-black ${activeTab === 'attendance' ? 'border-slate-950/20 bg-slate-950/15 text-slate-950' : 'border-slate-700 bg-slate-950 text-emerald-400'}`}>
              1
            </span>
            <span className="flex min-w-0 flex-col items-center leading-tight sm:items-start">
              <span className="w-full truncate text-[11px] font-bold sm:text-xs">Convocatoria</span>
              <span className={`hidden text-[10px] sm:block ${activeTab === 'attendance' ? 'text-slate-900/70' : 'text-slate-500'}`}>
                {confirmedPlayers.length} confirmados
              </span>
            </span>
          </button>

          <span aria-hidden="true" className="hidden text-slate-600 sm:block">→</span>

          <button
            type="button"
            onClick={() => setActiveTab('simulator')}
            aria-current={activeTab === 'simulator' ? 'step' : undefined}
            className={`flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-center transition cursor-pointer sm:flex-row sm:justify-start sm:gap-2.5 sm:px-3 sm:py-2.5 ${
              activeTab === 'simulator'
                ? 'bg-emerald-500 font-black text-slate-950 shadow-lg shadow-emerald-500/20'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[11px] font-black ${activeTab === 'simulator' ? 'border-slate-950/20 bg-slate-950/15 text-slate-950' : 'border-slate-700 bg-slate-950 text-emerald-400'}`}>
              2
            </span>
            <span className="flex min-w-0 flex-col items-center leading-tight sm:items-start">
              <span className="w-full truncate text-[11px] font-bold sm:text-xs">Simulador</span>
              <span className={`hidden text-[10px] sm:block ${activeTab === 'simulator' ? 'text-slate-900/70' : 'text-slate-500'}`}>
                Equipos Plan A / B
              </span>
            </span>
          </button>

          <span aria-hidden="true" className="hidden text-slate-600 sm:block">→</span>

          <button
            type="button"
            onClick={() => setActiveTab('acta')}
            aria-current={activeTab === 'acta' ? 'step' : undefined}
            className={`flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-center transition cursor-pointer sm:flex-row sm:justify-start sm:gap-2.5 sm:px-3 sm:py-2.5 ${
              activeTab === 'acta'
                ? 'bg-emerald-500 font-black text-slate-950 shadow-lg shadow-emerald-500/20'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[11px] font-black ${activeTab === 'acta' ? 'border-slate-950/20 bg-slate-950/15 text-slate-950' : 'border-slate-700 bg-slate-950 text-emerald-400'}`}>
              3
            </span>
            <span className="flex min-w-0 flex-col items-center leading-tight sm:items-start">
              <span className="w-full truncate text-[11px] font-bold sm:text-xs">Acta y Goles</span>
              <span className={`hidden text-[10px] sm:block ${activeTab === 'acta' ? 'text-slate-900/70' : 'text-slate-500'}`}>
                Resultado final
              </span>
            </span>
          </button>
        </div>
      </div>

      {/* Contenido según pestaña activa */}
      {activeTab === 'attendance' && (
        <div className="space-y-8">
          <AttendanceManager
            matchId={matchId}
            matchTitle="Convocatoria"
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
