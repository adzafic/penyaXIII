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

  const confirmedPlayers = useMemo(
    () => players.filter((p) => p.status === 'confirmed'),
    [players]
  );

  // Calcular equipos balanceados para Fútbol Sala
  const balancedTeams = useMemo(
    () => balanceFutsalTeams(confirmedPlayers),
    [confirmedPlayers]
  );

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
            yellowPlayers={balancedTeams.yellow}
            bluePlayers={balancedTeams.blue}
            allConfirmedPlayers={confirmedPlayers}
            initialGoalsYellow={goalsYellow}
            initialGoalsBlue={goalsBlue}
          />
        </div>
      )}
    </div>
  );
};
