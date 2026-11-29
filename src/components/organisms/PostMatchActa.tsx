import React, { useState, useEffect } from 'react';
import { Button } from '../atoms/Button';
import { TeamBadge } from '../atoms/TeamBadge';
import { Avatar } from '../atoms/Avatar';
import type { PlayerAttendanceItem } from './AttendanceManager';

export interface PostMatchActaProps {
  matchId: number;
  matchTitle?: string;
  matchStatus?: string;
  yellowPlayers?: PlayerAttendanceItem[];
  bluePlayers?: PlayerAttendanceItem[];
  allConfirmedPlayers?: PlayerAttendanceItem[];
  initialGoalsYellow?: number;
  initialGoalsBlue?: number;
  onSaveActa?: (data: {
    goalsYellow: number;
    goalsBlue: number;
    scorers: { playerId: number; team: 'yellow' | 'blue'; goals: number }[];
  }) => Promise<void> | void;
  onCreateNextMatch?: () => Promise<void> | void;
}

export const PostMatchActa: React.FC<PostMatchActaProps> = ({
  matchId,
  matchTitle = 'Acta del Partido',
  matchStatus = 'scheduled',
  yellowPlayers = [],
  bluePlayers = [],
  allConfirmedPlayers = [],
  initialGoalsYellow = 0,
  initialGoalsBlue = 0,
  onSaveActa,
  onCreateNextMatch,
}) => {
  // Inicializar los dos equipos
  const [yellowTeam, setYellowTeam] = useState<PlayerAttendanceItem[]>(() => {
    if (yellowPlayers.length > 0) return yellowPlayers;
    const mid = Math.ceil(allConfirmedPlayers.length / 2);
    return allConfirmedPlayers.slice(0, mid);
  });

  const [blueTeam, setBlueTeam] = useState<PlayerAttendanceItem[]>(() => {
    if (bluePlayers.length > 0) return bluePlayers;
    const mid = Math.ceil(allConfirmedPlayers.length / 2);
    return allConfirmedPlayers.slice(mid);
  });

  // Mantener los equipos sincronizados si cambian las props
  useEffect(() => {
    if (yellowPlayers.length > 0) setYellowTeam(yellowPlayers);
    if (bluePlayers.length > 0) setBlueTeam(bluePlayers);
  }, [yellowPlayers, bluePlayers]);

  // Registro de goles por jugador: { [playerId]: number }
  const [yellowGoalsByPlayer, setYellowGoalsByPlayer] = useState<{ [playerId: number]: number }>({});
  const [blueGoalsByPlayer, setBlueGoalsByPlayer] = useState<{ [playerId: number]: number }>({});

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(matchStatus === 'finished');
  const [saveError, setSaveError] = useState<string | null>(null);
  const [creatingNext, setCreatingNext] = useState(false);
  const [nextError, setNextError] = useState<string | null>(null);

  // Calcular goles totales por equipo a partir de los goles individuales
  const totalYellowGoals = Object.values(yellowGoalsByPlayer).reduce((sum, g) => sum + g, 0);
  const totalBlueGoals = Object.values(blueGoalsByPlayer).reduce((sum, g) => sum + g, 0);
  const isFinished = matchStatus === 'finished' || saved;

  // Funciones para sumar/restar goles
  const addYellowGoal = (playerId: number) => {
    setYellowGoalsByPlayer((prev) => ({
      ...prev,
      [playerId]: (prev[playerId] || 0) + 1,
    }));
  };

  const removeYellowGoal = (playerId: number) => {
    setYellowGoalsByPlayer((prev) => {
      const current = prev[playerId] || 0;
      if (current <= 0) return prev;
      return { ...prev, [playerId]: current - 1 };
    });
  };

  const addBlueGoal = (playerId: number) => {
    setBlueGoalsByPlayer((prev) => ({
      ...prev,
      [playerId]: (prev[playerId] || 0) + 1,
    }));
  };

  const removeBlueGoal = (playerId: number) => {
    setBlueGoalsByPlayer((prev) => {
      const current = prev[playerId] || 0;
      if (current <= 0) return prev;
      return { ...prev, [playerId]: current - 1 };
    });
  };

  // Mover jugador de camiseta si hubo cambio de equipo en el campo
  const moveToBlue = (player: PlayerAttendanceItem) => {
    setYellowTeam((prev) => prev.filter((p) => p.id !== player.id));
    setBlueTeam((prev) => [...prev, player]);
    // Traspasar goles si los hubiera
    const playerGoals = yellowGoalsByPlayer[player.id] || 0;
    if (playerGoals > 0) {
      setYellowGoalsByPlayer((prev) => {
        const copy = { ...prev };
        delete copy[player.id];
        return copy;
      });
      setBlueGoalsByPlayer((prev) => ({
        ...prev,
        [player.id]: (prev[player.id] || 0) + playerGoals,
      }));
    }
  };

  const moveToYellow = (player: PlayerAttendanceItem) => {
    setBlueTeam((prev) => prev.filter((p) => p.id !== player.id));
    setYellowTeam((prev) => [...prev, player]);
    const playerGoals = blueGoalsByPlayer[player.id] || 0;
    if (playerGoals > 0) {
      setBlueGoalsByPlayer((prev) => {
        const copy = { ...prev };
        delete copy[player.id];
        return copy;
      });
      setYellowGoalsByPlayer((prev) => ({
        ...prev,
        [player.id]: (prev[player.id] || 0) + playerGoals,
      }));
    }
  };

  const handleSave = async () => {
    const scorers: { playerId: number; team: 'yellow' | 'blue'; goals: number }[] = [];

    Object.entries(yellowGoalsByPlayer).forEach(([id, goals]) => {
      if (goals > 0) scorers.push({ playerId: Number(id), team: 'yellow', goals });
    });

    Object.entries(blueGoalsByPlayer).forEach(([id, goals]) => {
      if (goals > 0) scorers.push({ playerId: Number(id), team: 'blue', goals });
    });

    setSaveError(null);
    setSaving(true);
    try {
      if (onSaveActa) {
        await onSaveActa({
          goalsYellow: totalYellowGoals,
          goalsBlue: totalBlueGoals,
          scorers,
        });
      }
      setSaved(true);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Error guardando el acta');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateNext = async () => {
    if (!onCreateNextMatch) return;
    setNextError(null);
    setCreatingNext(true);
    try {
      await onCreateNextMatch();
    } catch (err) {
      setNextError(err instanceof Error ? err.message : 'Error creando el próximo partido');
      setCreatingNext(false);
    }
  };

  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-900 p-4 shadow-xl sm:p-6">
      <div className="mb-6 flex flex-col justify-between gap-2 border-b border-slate-800 pb-4 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <span className="block text-xs font-bold uppercase tracking-wider text-emerald-400">
            Acta Post-Partido
          </span>
          <h3 className="text-xl font-black text-white sm:text-2xl">Goles por Camiseta</h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Los jugadores están divididos en sus equipos. Al sumar un gol a un jugador se suma al marcador de su camiseta.
          </p>
        </div>
        <span className="whitespace-nowrap rounded-xl border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs text-slate-400">
          ⏱️ Viernes 21:30h (Fin de partido)
        </span>
      </div>

      {/* Marcador Dinámico Automático */}
      <div className="relative mb-8 overflow-hidden rounded-3xl border border-slate-800 bg-slate-950/90 p-4 text-center shadow-2xl sm:p-6">
        <span className="mb-3 block text-xs font-bold uppercase tracking-wider text-slate-400">
          Marcador Final en Directo
        </span>
        <div className="flex items-center justify-center gap-3 sm:gap-16">
          {/* Marcador Amarillo */}
          <div className="flex flex-col items-center">
            <TeamBadge team="yellow" size="md" className="mb-2" shortLabelOnMobile />
            <span className="font-mono text-4xl font-black tracking-tight text-amber-400 sm:text-7xl">
              {totalYellowGoals}
            </span>
            <span className="mt-1 text-[11px] font-bold uppercase text-amber-300/80">
              <span className="sm:hidden">Goles</span>
              <span className="hidden sm:inline">Goles Amarillo</span>
            </span>
          </div>

          <span className="font-mono text-2xl font-black text-slate-700 sm:text-4xl">:</span>

          {/* Marcador Azul */}
          <div className="flex flex-col items-center">
            <TeamBadge team="blue" size="md" className="mb-2" shortLabelOnMobile />
            <span className="font-mono text-4xl font-black tracking-tight text-blue-400 sm:text-7xl">
              {totalBlueGoals}
            </span>
            <span className="mt-1 text-[11px] font-bold uppercase text-blue-300/80">
              <span className="sm:hidden">Goles</span>
              <span className="hidden sm:inline">Goles Azul</span>
            </span>
          </div>
        </div>
      </div>

      {/* Columnas de los 2 Equipos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* EQUIPO AMARILLO */}
        <div className="bg-amber-500/5 border-2 border-amber-500/30 rounded-3xl p-3 relative sm:p-5">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-amber-500/20">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-amber-400" />
              <h4 className="text-base font-black text-white">
                <span className="sm:hidden">🟡 Amarillo</span>
                <span className="hidden sm:inline">🟡 Equipo Amarillo</span>
              </h4>
              <span className="whitespace-nowrap text-xs font-bold text-amber-300/80">
                ({yellowTeam.length} jug.)
              </span>
            </div>
            <div className="shrink-0 rounded-xl border border-amber-400/40 bg-amber-500/20 px-2 py-1 sm:px-3">
              <span className="text-sm font-black text-amber-300">
                {totalYellowGoals} {totalYellowGoals === 1 ? 'Gol' : 'Goles'}
              </span>
            </div>
          </div>

          <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
            {yellowTeam.length === 0 ? (
              <p className="text-xs text-slate-500 italic text-center py-4">
                No hay jugadores en el equipo amarillo
              </p>
            ) : (
              yellowTeam.map((player) => {
                const goals = yellowGoalsByPlayer[player.id] || 0;

                return (
                  <div
                    key={player.id}
                    className="rounded-2xl border border-amber-500/20 bg-slate-900 p-2.5 text-xs shadow-md transition hover:border-amber-400/50 sm:flex sm:items-center sm:justify-between sm:gap-2 sm:p-3"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
                      <Avatar name={player.name} dorsal={player.dorsal} team="yellow" size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="min-w-0 truncate font-bold text-white text-sm">{player.name}</span>
                          {player.nickname && (
                            <span className="hidden shrink-0 truncate text-[10px] font-medium italic text-amber-400/80 sm:inline">
                              "{player.nickname}"
                            </span>
                          )}
                        </div>
                        <span className="mt-0.5 block text-[11px] text-slate-400">{player.position}</span>
                      </div>
                    </div>

                    <div className="mt-2 flex items-center justify-between gap-2 sm:mt-0 sm:justify-end">
                      <button
                        type="button"
                        onClick={() => moveToBlue(player)}
                        className="whitespace-nowrap text-[10px] text-blue-400 hover:text-blue-300 hover:underline"
                        title="Cambiar a camiseta azul"
                      >
                        <span className="sm:hidden">→ Azul</span>
                        <span className="hidden sm:inline">→ Pasar a Azul</span>
                      </button>

                    {/* Contador de Goles con Amarillo */}
                    <div className="flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-950 px-1.5 py-1 sm:px-2">
                      <button
                        type="button"
                        onClick={() => removeYellowGoal(player.id)}
                        disabled={goals <= 0}
                        className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-lg bg-slate-800 font-bold text-slate-300 disabled:opacity-20 sm:h-7 sm:w-7 hover:bg-slate-700"
                        title="Restar gol"
                      >
                        -
                      </button>
                      <span className="min-w-[24px] px-1 text-center font-mono text-sm font-black text-amber-400 sm:min-w-[28px] sm:px-2">
                        {goals}
                      </span>
                      <button
                        type="button"
                        onClick={() => addYellowGoal(player.id)}
                        className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-lg bg-amber-400 font-black text-slate-950 shadow-sm shadow-amber-400/30 hover:bg-amber-300 sm:h-7 sm:w-7"
                        title="Sumar gol con camiseta amarilla"
                      >
                        +
                      </button>
                    </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* EQUIPO AZUL */}
        <div className="bg-blue-500/5 border-2 border-blue-500/30 rounded-3xl p-3 relative sm:p-5">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-blue-500/20">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-blue-400" />
              <h4 className="text-base font-black text-white">
                <span className="sm:hidden">🔵 Azul</span>
                <span className="hidden sm:inline">🔵 Equipo Azul</span>
              </h4>
              <span className="whitespace-nowrap text-xs font-bold text-blue-300/80">
                ({blueTeam.length} jug.)
              </span>
            </div>
            <div className="shrink-0 rounded-xl border border-blue-400/40 bg-blue-500/20 px-2 py-1 sm:px-3">
              <span className="text-sm font-black text-blue-300">
                {totalBlueGoals} {totalBlueGoals === 1 ? 'Gol' : 'Goles'}
              </span>
            </div>
          </div>

          <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
            {blueTeam.length === 0 ? (
              <p className="text-xs text-slate-500 italic text-center py-4">
                No hay jugadores en el equipo azul
              </p>
            ) : (
              blueTeam.map((player) => {
                const goals = blueGoalsByPlayer[player.id] || 0;

                return (
                  <div
                    key={player.id}
                    className="rounded-2xl border border-blue-500/20 bg-slate-900 p-2.5 text-xs shadow-md transition hover:border-blue-400/50 sm:flex sm:items-center sm:justify-between sm:gap-2 sm:p-3"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
                      <Avatar name={player.name} dorsal={player.dorsal} team="blue" size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="min-w-0 truncate font-bold text-white text-sm">{player.name}</span>
                          {player.nickname && (
                            <span className="hidden shrink-0 truncate text-[10px] font-medium italic text-blue-400/80 sm:inline">
                              "{player.nickname}"
                            </span>
                          )}
                        </div>
                        <span className="mt-0.5 block text-[11px] text-slate-400">{player.position}</span>
                      </div>
                    </div>

                    <div className="mt-2 flex items-center justify-between gap-2 sm:mt-0 sm:justify-end">
                      <button
                        type="button"
                        onClick={() => moveToYellow(player)}
                        className="whitespace-nowrap text-[10px] text-amber-400 hover:text-amber-300 hover:underline"
                        title="Cambiar a camiseta amarilla"
                      >
                        <span className="sm:hidden">← Amarillo</span>
                        <span className="hidden sm:inline">← Pasar a Amarillo</span>
                      </button>

                    {/* Contador de Goles con Azul */}
                    <div className="flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-950 px-1.5 py-1 sm:px-2">
                      <button
                        type="button"
                        onClick={() => removeBlueGoal(player.id)}
                        disabled={goals <= 0}
                        className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-lg bg-slate-800 font-bold text-slate-300 disabled:opacity-20 sm:h-7 sm:w-7 hover:bg-slate-700"
                        title="Restar gol"
                      >
                        -
                      </button>
                      <span className="min-w-[24px] px-1 text-center font-mono text-sm font-black text-blue-400 sm:min-w-[28px] sm:px-2">
                        {goals}
                      </span>
                      <button
                        type="button"
                        onClick={() => addBlueGoal(player.id)}
                        className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-lg bg-blue-500 font-black text-white shadow-sm shadow-blue-500/30 hover:bg-blue-400 sm:h-7 sm:w-7"
                        title="Sumar gol con camiseta azul"
                      >
                        +
                      </button>
                    </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Botón de Guardar Acta */}
      <div className="pt-4 border-t border-slate-800 space-y-3">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="text-xs text-slate-400 text-center sm:text-left">
            {isFinished
              ? 'El acta está cerrada. Los goles cuentan para Pichichis e Histórico.'
              : 'Al pulsar guardar, se cerrará el acta y los goles sumarán a Pichichis e Histórico.'}
          </span>
          <Button
            type="button"
            variant="emerald"
            onClick={handleSave}
            disabled={saving || isFinished}
            className="font-bold shadow-xl shadow-emerald-500/20 px-6 py-3 shrink-0 disabled:opacity-60"
          >
            {saving ? 'Guardando...' : isFinished ? '✓ Acta cerrada' : '💾 Guardar y cerrar acta'}
          </Button>
        </div>

        {saveError && (
          <div className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2">
            {saveError}
          </div>
        )}

        {isFinished && onCreateNextMatch && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-950/60 border border-slate-800 rounded-2xl p-4">
            <div>
              <p className="text-sm font-bold text-white">¿Listo para la semana que viene?</p>
              <p className="text-xs text-slate-400">Crea el partido del próximo viernes a las 20:30h con la misma configuración.</p>
            </div>
            <Button
              type="button"
              variant="primary"
              onClick={handleCreateNext}
              disabled={creatingNext}
              className="font-bold px-5 py-2.5 shrink-0 disabled:opacity-60"
            >
              {creatingNext ? 'Creando...' : '📅 Crear próximo partido'}
            </Button>
          </div>
        )}

        {nextError && (
          <div className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2">
            {nextError}
          </div>
        )}
      </div>
    </div>
  );
};
