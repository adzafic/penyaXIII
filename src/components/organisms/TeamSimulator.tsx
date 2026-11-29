import React, { useState, useMemo } from 'react';
import { TeamBadge } from '../atoms/TeamBadge';
import { Avatar } from '../atoms/Avatar';
import { WhatsAppShareButton } from '../molecules/WhatsAppShareButton';
import type { PlayerAttendanceItem } from './AttendanceManager';

export interface TeamSimulatorProps {
  confirmedPlayers: PlayerAttendanceItem[];
  matchTitle?: string;
  matchDate?: string;
  location?: string;
}

export const TeamSimulator: React.FC<TeamSimulatorProps> = ({
  confirmedPlayers,
  matchTitle = 'Fútbol Sala Peña XIII (5 vs 5)',
  matchDate = 'Viernes 20:30h',
  location = 'Pabellón Polideportivo',
}) => {
  const [activePlan, setActivePlan] = useState<'A' | 'B'>('A');

  // Calcular la media global de cada jugador (1-10)
  const playersWithRating = useMemo(() => {
    return confirmedPlayers.map((p) => {
      const overall =
        (p.shooting + p.passing + p.stamina + p.vision + p.positioning + p.dribbling) / 6;
      return {
        ...p,
        overall: Number(overall.toFixed(1)),
      };
    });
  }, [confirmedPlayers]);

  // Algoritmo de balanceo adaptado a Fútbol Sala (1 Portero + Cierres + Alas + Pívots)
  const { planA, planB } = useMemo(() => {
    if (playersWithRating.length < 2) {
      return {
        planA: { yellow: [], blue: [] },
        planB: { yellow: [], blue: [] },
      };
    }

    // Clasificar posiciones de fútbol sala
    const por = playersWithRating.filter((p) => p.position === 'Portero').sort((a, b) => b.overall - a.overall);
    const cierres = playersWithRating.filter((p) => p.position === 'Cierre' || p.position === 'Defensa').sort((a, b) => b.overall - a.overall);
    const alas = playersWithRating.filter((p) => p.position === 'Ala' || p.position === 'Centrocampista').sort((a, b) => b.overall - a.overall);
    const pivots = playersWithRating.filter((p) => p.position === 'Pívot' || p.position === 'Delantero').sort((a, b) => b.overall - a.overall);

    const yellowA: typeof playersWithRating = [];
    const blueA: typeof playersWithRating = [];

    // Snake draft por posición asegurando paridad
    const distribute = (group: typeof playersWithRating) => {
      group.forEach((player) => {
        const sumY = yellowA.reduce((acc, p) => acc + p.overall, 0);
        const sumB = blueA.reduce((acc, p) => acc + p.overall, 0);
        // Si tienen diferente número de jugadores, priorizar igualar cantidad
        if (yellowA.length < blueA.length) {
          yellowA.push(player);
        } else if (blueA.length < yellowA.length) {
          blueA.push(player);
        } else if (sumY <= sumB) {
          yellowA.push(player);
        } else {
          blueA.push(player);
        }
      });
    };

    distribute(por);
    distribute(cierres);
    distribute(alas);
    distribute(pivots);

    // Plan B: Intercambio táctico alternativo
    const yellowB = [...yellowA];
    const blueB = [...blueA];

    if (yellowB.length > 1 && blueB.length > 1) {
      // Intercambiar dos alas o cierres de similar media para variar el emparejamiento
      const temp = yellowB[1];
      yellowB[1] = blueB[1];
      blueB[1] = temp;
    }

    return {
      planA: { yellow: yellowA, blue: blueA },
      planB: { yellow: yellowB, blue: blueB },
    };
  }, [playersWithRating]);

  const currentTeams = activePlan === 'A' ? planA : planB;

  const yellowAvg =
    currentTeams.yellow.length > 0
      ? (
          currentTeams.yellow.reduce((sum, p) => sum + p.overall, 0) /
          currentTeams.yellow.length
        ).toFixed(1)
      : '0.0';

  const blueAvg =
    currentTeams.blue.length > 0
      ? (
          currentTeams.blue.reduce((sum, p) => sum + p.overall, 0) /
          currentTeams.blue.length
        ).toFixed(1)
      : '0.0';

  const diff = Math.abs(Number(yellowAvg) - Number(blueAvg)).toFixed(1);

  if (confirmedPlayers.length < 2) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center text-slate-400">
        <span className="text-4xl block mb-2">⚖️</span>
        <h3 className="text-lg font-bold text-white mb-1">Simulador de Equipos Futsal</h3>
        <p className="text-sm">
          Se necesitan al menos 2 jugadores confirmados para repartir las posiciones de fútbol sala (portero + 4 de campo).
        </p>
      </div>
    );
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 shadow-2xl sm:p-6">
      {/* Cabecera y Selector de Plan */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-800 pb-4 sm:flex-row sm:items-center sm:pb-6">
        <div className="min-w-0">
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <span className="text-xl">⚖️</span>
            <h3 className="text-xl font-black text-white sm:text-2xl">Simulador</h3>
            <span className="whitespace-nowrap rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-bold text-emerald-400">
              4 + Portero (5 vs 5)
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Reparto equilibrado de porteros, cierres, alas y pívots con {confirmedPlayers.length} confirmados.
          </p>
        </div>

        {/* Pestañas Plan A / Plan B */}
        <div className="flex items-center rounded-2xl border border-slate-800 bg-slate-950 p-1.5">
          <button
            type="button"
            onClick={() => setActivePlan('A')}
            className={`flex items-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 py-2 text-[11px] font-bold transition cursor-pointer sm:px-4 sm:text-xs ${
              activePlan === 'A'
                ? 'bg-emerald-500 text-slate-950 shadow-md font-black'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <span>⭐</span>
            <span className="sm:hidden">Plan A</span>
            <span className="hidden sm:inline">Plan A (Principal)</span>
          </button>
          <button
            type="button"
            onClick={() => setActivePlan('B')}
            className={`flex items-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 py-2 text-[11px] font-bold transition cursor-pointer sm:px-4 sm:text-xs ${
              activePlan === 'B'
                ? 'bg-emerald-500 text-slate-950 shadow-md font-black'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <span>🔄</span>
            <span className="sm:hidden">Plan B</span>
            <span className="hidden sm:inline">Plan B (Alternativo)</span>
          </button>
        </div>
      </div>

      {/* Indicador de Equilibrio y Convocatoria Futsal */}
      <div className="my-4 p-3 rounded-2xl bg-slate-950/70 border border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <span className="text-base">📊</span>
          <span className="text-slate-300 font-medium">
            Diferencia de media: <strong className="text-emerald-400">{diff} pts</strong>
          </span>
          <span className="text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full">
            {Number(diff) <= 0.3 ? '✓ Máxima Paridad' : 'Equilibrado'}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-slate-400 font-medium">
            {currentTeams.yellow.length} vs {currentTeams.blue.length} jugadores
          </span>
          <span className="text-emerald-400 font-bold bg-slate-900 px-2 py-0.5 rounded-md border border-slate-700">
            {confirmedPlayers.length === 10
              ? '✓ Convocatoria 10/10 exacta'
              : confirmedPlayers.length > 10
              ? `5 vs 5 + ${confirmedPlayers.length - 10} cambios`
              : `Faltan ${10 - confirmedPlayers.length} para 5 vs 5`}
          </span>
        </div>
      </div>

      {/* Cuadrícula de Equipos: Amarillo vs Azul */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 my-6">
        {/* EQUIPO AMARILLO */}
        <div className="bg-amber-500/5 border-2 border-amber-500/30 rounded-3xl p-3 relative overflow-hidden sm:p-5">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-amber-500/20">
            <div className="flex items-center gap-2">
              <TeamBadge team="yellow" size="md" />
              <span className="text-xs text-amber-300/80 font-semibold">
                ({currentTeams.yellow.length} jug.)
              </span>
            </div>
            <div className="text-right">
              <span className="text-2xl font-black text-amber-400">{yellowAvg}</span>
              <span className="text-[10px] uppercase font-bold text-amber-300 block">Media</span>
            </div>
          </div>

          <div className="space-y-2">
            {currentTeams.yellow.map((player) => (
              <div
                key={player.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-amber-500/20 bg-slate-900/90 p-2.5 text-xs transition hover:border-amber-400/50 sm:gap-3"
              >
                <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
                  <Avatar name={player.name} dorsal={player.dorsal} photoUrl={player.photoUrl} team="yellow" size="sm" />
                  <div className="min-w-0">
                    <div className="flex flex-col items-start gap-0.5 sm:flex-row sm:items-center sm:gap-1.5">
                      <span className="max-w-full truncate font-bold text-white text-sm">{player.name}</span>
                      {player.nickname && (
                        <span className="max-w-full truncate text-[10px] font-medium italic text-amber-400/80">
                          "{player.nickname}"
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-slate-400 font-medium">
                      {player.position}
                    </span>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="hidden text-[10px] font-mono text-slate-500 sm:inline">
                    CH:{player.shooting} PS:{player.passing}
                  </span>
                  <span className="rounded-lg border border-amber-400/30 bg-amber-500/20 px-1.5 py-0.5 text-xs font-black text-amber-300 sm:px-2">
                    {player.overall}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* EQUIPO AZUL */}
        <div className="bg-blue-500/5 border-2 border-blue-500/30 rounded-3xl p-3 relative overflow-hidden sm:p-5">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-blue-500/20">
            <div className="flex items-center gap-2">
              <TeamBadge team="blue" size="md" />
              <span className="text-xs text-blue-300/80 font-semibold">
                ({currentTeams.blue.length} jug.)
              </span>
            </div>
            <div className="text-right">
              <span className="text-2xl font-black text-blue-400">{blueAvg}</span>
              <span className="text-[10px] uppercase font-bold text-blue-300 block">Media</span>
            </div>
          </div>

          <div className="space-y-2">
            {currentTeams.blue.map((player) => (
              <div
                key={player.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-blue-500/20 bg-slate-900/90 p-2.5 text-xs transition hover:border-blue-400/50 sm:gap-3"
              >
                <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
                  <Avatar name={player.name} dorsal={player.dorsal} photoUrl={player.photoUrl} team="blue" size="sm" />
                  <div className="min-w-0">
                    <div className="flex flex-col items-start gap-0.5 sm:flex-row sm:items-center sm:gap-1.5">
                      <span className="max-w-full truncate font-bold text-white text-sm">{player.name}</span>
                      {player.nickname && (
                        <span className="max-w-full truncate text-[10px] font-medium italic text-blue-400/80">
                          "{player.nickname}"
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-slate-400 font-medium">
                      {player.position}
                    </span>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="hidden text-[10px] font-mono text-slate-500 sm:inline">
                    CH:{player.shooting} PS:{player.passing}
                  </span>
                  <span className="rounded-lg border border-blue-400/30 bg-blue-500/20 px-1.5 py-0.5 text-xs font-black text-blue-300 sm:px-2">
                    {player.overall}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Botón WhatsApp */}
      <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-xs text-slate-400">
          ¿Listos los equipos de Fútbol Sala? Publica la convocatoria en el grupo de WhatsApp:
        </p>
        <WhatsAppShareButton
          matchTitle={matchTitle}
          matchDate={matchDate}
          location={location}
          yellowTeam={currentTeams.yellow.map((p) => ({ name: p.name, position: p.position }))}
          blueTeam={currentTeams.blue.map((p) => ({ name: p.name, position: p.position }))}
          planType={activePlan === 'A' ? 'Plan A' : 'Plan B'}
        />
      </div>
    </div>
  );
};
