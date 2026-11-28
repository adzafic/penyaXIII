import React, { useState } from 'react';
import { Badge } from '../atoms/Badge';
import { Button } from '../atoms/Button';
import { Avatar } from '../atoms/Avatar';

export interface PlayerAttendanceItem {
  id: number;
  name: string;
  nickname?: string | null;
  dorsal: number;
  position: string;
  photoUrl?: string | null;
  status: 'confirmed' | 'doubtful' | 'declined';
  shooting: number;
  passing: number;
  stamina: number;
  vision: number;
  positioning: number;
  dribbling: number;
}

export interface AttendanceManagerProps {
  matchId: number;
  matchTitle: string;
  matchDate: string;
  location: string;
  initialPlayers: PlayerAttendanceItem[];
  onAttendanceChange?: (players: PlayerAttendanceItem[]) => void;
}

export const AttendanceManager: React.FC<AttendanceManagerProps> = ({
  matchId,
  matchTitle,
  matchDate,
  location,
  initialPlayers,
  onAttendanceChange,
}) => {
  const [playersList, setPlayersList] = useState<PlayerAttendanceItem[]>(initialPlayers);
  const [selectedPlayerId, setSelectedPlayerId] = useState<number>(initialPlayers[0]?.id || 1);

  const confirmed = playersList.filter((p) => p.status === 'confirmed');
  const doubtful = playersList.filter((p) => p.status === 'doubtful');
  const declined = playersList.filter((p) => p.status === 'declined');

  const updateStatus = (playerId: number, newStatus: 'confirmed' | 'doubtful' | 'declined') => {
    const updated = playersList.map((p) => (p.id === playerId ? { ...p, status: newStatus } : p));
    setPlayersList(updated);
    if (onAttendanceChange) {
      onAttendanceChange(updated);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
      {/* Header Convocatoria */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="emerald">Convocatoria Abierta</Badge>
            <span className="text-xs text-slate-400 font-medium">Viernes 20:30h (1h)</span>
          </div>
          <h2 className="text-2xl font-black text-white">{matchTitle}</h2>
          <p className="text-sm text-slate-400 mt-1 flex items-center gap-2">
            <span>📅 {matchDate}</span>
            <span>•</span>
            <span>📍 {location}</span>
          </p>
        </div>

        {/* Contadores */}
        <div className="flex items-center gap-2 bg-slate-950/60 p-2 rounded-2xl border border-slate-800">
          <div className="px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-center min-w-[70px]">
            <span className="block text-xl font-black text-emerald-400">{confirmed.length}</span>
            <span className="text-[10px] font-bold text-emerald-300 uppercase">Voy</span>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-center min-w-[70px]">
            <span className="block text-xl font-black text-amber-400">{doubtful.length}</span>
            <span className="text-[10px] font-bold text-amber-300 uppercase">Duda</span>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-center min-w-[70px]">
            <span className="block text-xl font-black text-rose-400">{declined.length}</span>
            <span className="text-[10px] font-bold text-rose-300 uppercase">Baja</span>
          </div>
        </div>
      </div>

      {/* Selector Rápido de Jugador para marcar asistencia */}
      <div className="my-6 p-4 rounded-2xl bg-slate-950/80 border border-slate-800/80">
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
          ¿Quién eres? Selecciona tu jugador y confirma tu asistencia:
        </label>
        <div className="flex flex-col sm:flex-row gap-3">
          <select
            value={selectedPlayerId}
            onChange={(e) => setSelectedPlayerId(Number(e.target.value))}
            className="bg-slate-900 border border-slate-700 text-white rounded-xl px-4 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 flex-1"
          >
            {playersList.map((player) => (
              <option key={player.id} value={player.id}>
                #{player.dorsal} {player.name} ({player.position}) - Estado actual: {player.status === 'confirmed' ? '✅ Voy' : player.status === 'doubtful' ? '❓ Duda' : '❌ No puedo'}
              </option>
            ))}
          </select>

          <div className="grid grid-cols-3 gap-2">
            <Button
              type="button"
              variant="emerald"
              isActive={playersList.find((p) => p.id === selectedPlayerId)?.status === 'confirmed'}
              onClick={() => updateStatus(selectedPlayerId, 'confirmed')}
              className="!py-2 text-xs"
            >
              ⚽ Voy
            </Button>
            <Button
              type="button"
              variant="amber"
              isActive={playersList.find((p) => p.id === selectedPlayerId)?.status === 'doubtful'}
              onClick={() => updateStatus(selectedPlayerId, 'doubtful')}
              className="!py-2 text-xs"
            >
              🤔 Duda
            </Button>
            <Button
              type="button"
              variant="rose"
              isActive={playersList.find((p) => p.id === selectedPlayerId)?.status === 'declined'}
              onClick={() => updateStatus(selectedPlayerId, 'declined')}
              className="!py-2 text-xs"
            >
              ❌ Baja
            </Button>
          </div>
        </div>
      </div>

      {/* Listas por estado */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Confirmados */}
        <div className="bg-slate-950/40 border border-slate-800/80 rounded-2xl p-4">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              <h3 className="text-sm font-bold text-white">Confirmados</h3>
            </div>
            <span className="text-xs font-black text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
              {confirmed.length}
            </span>
          </div>
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {confirmed.length === 0 ? (
              <p className="text-xs text-slate-500 italic py-2 text-center">Nadie ha confirmado aún</p>
            ) : (
              confirmed.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between p-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-emerald-500/30 transition text-xs"
                >
                  <div className="flex items-center gap-2">
                    <Avatar name={p.name} dorsal={p.dorsal} photoUrl={p.photoUrl} size="sm" />
                    <div>
                      <span className="font-bold text-white block">{p.name}</span>
                      <span className="text-[10px] text-slate-400">{p.position}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => updateStatus(p.id, 'declined')}
                    title="Cambiar a baja"
                    className="text-slate-500 hover:text-rose-400 p-1"
                  >
                    ✕
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Dudas */}
        <div className="bg-slate-950/40 border border-slate-800/80 rounded-2xl p-4">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
              <h3 className="text-sm font-bold text-white">Dudas</h3>
            </div>
            <span className="text-xs font-black text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full">
              {doubtful.length}
            </span>
          </div>
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {doubtful.length === 0 ? (
              <p className="text-xs text-slate-500 italic py-2 text-center">No hay dudas</p>
            ) : (
              doubtful.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between p-2 rounded-xl bg-slate-900 border border-slate-800 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <Avatar name={p.name} dorsal={p.dorsal} photoUrl={p.photoUrl} size="sm" />
                    <div>
                      <span className="font-bold text-white block">{p.name}</span>
                      <span className="text-[10px] text-amber-400/80">Por confirmar</span>
                    </div>
                  </div>
                  <button
                    onClick={() => updateStatus(p.id, 'confirmed')}
                    title="Pasar a confirmado"
                    className="text-emerald-400 hover:text-emerald-300 font-bold px-1.5 py-0.5 bg-emerald-500/10 rounded"
                  >
                    ✓ Voy
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Bajas */}
        <div className="bg-slate-950/40 border border-slate-800/80 rounded-2xl p-4">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
              <h3 className="text-sm font-bold text-white">Bajas</h3>
            </div>
            <span className="text-xs font-black text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded-full">
              {declined.length}
            </span>
          </div>
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {declined.length === 0 ? (
              <p className="text-xs text-slate-500 italic py-2 text-center">Sin bajas registradas</p>
            ) : (
              declined.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between p-2 rounded-xl bg-slate-900/60 border border-slate-800 text-xs opacity-75"
                >
                  <div className="flex items-center gap-2">
                    <Avatar name={p.name} dorsal={p.dorsal} photoUrl={p.photoUrl} size="sm" />
                    <span className="text-slate-300">{p.name}</span>
                  </div>
                  <button
                    onClick={() => updateStatus(p.id, 'confirmed')}
                    title="Pasar a confirmado"
                    className="text-emerald-400 hover:text-emerald-300 text-[10px] font-bold"
                  >
                    + Sumar
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
