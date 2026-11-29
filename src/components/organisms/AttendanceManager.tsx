import React, { useEffect, useId, useRef, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { Button } from '../atoms/Button';
import { Avatar } from '../atoms/Avatar';

type AttendanceStatus = 'confirmed' | 'doubtful' | 'declined';

export interface PlayerAttendanceItem {
  id: number;
  name: string;
  nickname?: string | null;
  dorsal: number;
  position: string;
  photoUrl?: string | null;
  status: AttendanceStatus;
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
  location: string;
  initialPlayers: PlayerAttendanceItem[];
  onAttendanceChange?: (players: PlayerAttendanceItem[]) => void;
}

export const AttendanceManager: React.FC<AttendanceManagerProps> = ({
  matchId,
  matchTitle,
  location,
  initialPlayers,
  onAttendanceChange,
}) => {
  const [playersList, setPlayersList] = useState<PlayerAttendanceItem[]>(initialPlayers);
  const [selectedPlayerId, setSelectedPlayerId] = useState<number>(initialPlayers[0]?.id || 1);
  const [draggingId, setDraggingId] = useState<number | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const confirmed = playersList.filter((p) => p.status === 'confirmed');
  const doubtful = playersList.filter((p) => p.status === 'doubtful');
  const declined = playersList.filter((p) => p.status === 'declined');
  const draggingPlayer = playersList.find((p) => p.id === draggingId) ?? null;
  // Id estable entre servidor y cliente para los aria-* de dnd-kit (evita error de hidratación)
  const dndId = useId();

  // Ratón: arrastra al mover 5px (los botones siguen funcionando con clic).
  // Táctil: mantener pulsado 200ms para no bloquear el scroll de las listas.
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 5 } }),
    useSensor(KeyboardSensor),
  );

  const applyStatus = (playerId: number, status: AttendanceStatus) => {
    setPlayersList((prev) => prev.map((p) => (p.id === playerId ? { ...p, status } : p)));
  };

  // Mantener sincronizado al padre (simulador y acta usan los confirmados)
  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    onAttendanceChange?.(playersList);
  }, [playersList]);

  const updateStatus = async (playerId: number, newStatus: AttendanceStatus) => {
    const previousStatus = playersList.find((p) => p.id === playerId)?.status;
    if (!previousStatus || previousStatus === newStatus) return;

    setSaveError(null);
    applyStatus(playerId, newStatus);

    try {
      const res = await fetch(`/api/matches/${matchId}/attendance`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId, status: newStatus }),
      });
      const payload = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(payload?.error || 'No se pudo guardar la asistencia');
      }
    } catch (err) {
      applyStatus(playerId, previousStatus);
      setSaveError(err instanceof Error ? err.message : 'Error guardando la asistencia');
    }
  };

  const handleDragStart = (event: DragStartEvent) => {
    setDraggingId(Number(event.active.id));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setDraggingId(null);
    if (!event.over) return;
    updateStatus(Number(event.active.id), event.over.id as AttendanceStatus);
  };

  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-900 p-4 shadow-xl sm:p-6">
      {/* Header Convocatoria */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-800 pb-4 sm:flex-row sm:items-center sm:pb-6">
        <div className="min-w-0">
          <h2 className="text-xl font-black text-white sm:text-2xl">{matchTitle}</h2>
          <p className="mt-1 text-sm text-slate-400">
            📍 {location}
          </p>
        </div>

        {/* Contadores */}
        <div className="flex items-center gap-2 rounded-2xl border border-slate-800 bg-slate-950/60 p-1.5 sm:p-2">
          <div className="min-w-[58px] rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-2 py-1 text-center sm:min-w-[70px] sm:px-3 sm:py-1.5">
            <span className="block text-lg font-black text-emerald-400 sm:text-xl">{confirmed.length}</span>
            <span className="text-[10px] font-bold uppercase text-emerald-300">Voy</span>
          </div>
          <div className="min-w-[58px] rounded-xl border border-amber-500/30 bg-amber-500/15 px-2 py-1 text-center sm:min-w-[70px] sm:px-3 sm:py-1.5">
            <span className="block text-lg font-black text-amber-400 sm:text-xl">{doubtful.length}</span>
            <span className="text-[10px] font-bold uppercase text-amber-300">Duda</span>
          </div>
          <div className="min-w-[58px] rounded-xl border border-rose-500/30 bg-rose-500/15 px-2 py-1 text-center sm:min-w-[70px] sm:px-3 sm:py-1.5">
            <span className="block text-lg font-black text-rose-400 sm:text-xl">{declined.length}</span>
            <span className="text-[10px] font-bold uppercase text-rose-300">Baja</span>
          </div>
        </div>
      </div>

      {/* Selector Rápido de Jugador para marcar asistencia */}
      <div className="my-4 rounded-2xl border border-slate-800/80 bg-slate-950/80 p-3 sm:my-6 sm:p-4">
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

      {saveError && (
        <div className="mb-4 rounded-lg border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-xs text-rose-400">
          {saveError}
        </div>
      )}

      {/* Listas por estado (se puede arrastrar entre cajas) */}
      <DndContext id={dndId} sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd} onDragCancel={() => setDraggingId(null)}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {COLUMNS.map((column) => {
            const columnPlayers = playersList.filter((p) => p.status === column.status);
            return (
              <DroppableColumn key={column.status} column={column} count={columnPlayers.length}>
                {columnPlayers.map((p) => (
                  <DraggablePlayer key={p.id} player={p} column={column} onAction={updateStatus} />
                ))}
              </DroppableColumn>
            );
          })}
        </div>

        <DragOverlay>
          {draggingPlayer ? (
            <PlayerCard player={draggingPlayer} column={COLUMNS.find((c) => c.status === draggingPlayer.status)!} isOverlay />
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
};

interface ColumnConfig {
  status: AttendanceStatus;
  title: string;
  emptyText: string;
  dotClass: string;
  badgeClass: string;
  overClass: string;
}

const COLUMNS: ColumnConfig[] = [
  {
    status: 'confirmed',
    title: 'Confirmados',
    emptyText: 'Nadie ha confirmado aún',
    dotClass: 'bg-emerald-400',
    badgeClass: 'text-emerald-400 bg-emerald-500/10',
    overClass: 'border-emerald-500/60 bg-emerald-500/5',
  },
  {
    status: 'doubtful',
    title: 'Dudas',
    emptyText: 'No hay dudas',
    dotClass: 'bg-amber-400',
    badgeClass: 'text-amber-400 bg-amber-500/10',
    overClass: 'border-amber-500/60 bg-amber-500/5',
  },
  {
    status: 'declined',
    title: 'Bajas',
    emptyText: 'Sin bajas registradas',
    dotClass: 'bg-rose-400',
    badgeClass: 'text-rose-400 bg-rose-500/10',
    overClass: 'border-rose-500/60 bg-rose-500/5',
  },
];

const DroppableColumn: React.FC<{ column: ColumnConfig; count: number; children: React.ReactNode }> = ({
  column,
  count,
  children,
}) => {
  const { setNodeRef, isOver } = useDroppable({ id: column.status });

  return (
    <div
      ref={setNodeRef}
      className={`rounded-2xl border p-3 transition sm:p-4 ${isOver ? column.overClass : 'border-slate-800/80 bg-slate-950/40'}`}
    >
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full ${column.dotClass}`} />
          <h3 className="text-sm font-bold text-white">{column.title}</h3>
        </div>
        <span className={`text-xs font-black px-2 py-0.5 rounded-full ${column.badgeClass}`}>{count}</span>
      </div>
      <div className="max-h-[240px] min-h-[48px] space-y-2 overflow-y-auto pr-1 sm:max-h-72">
        {count === 0 ? <p className="text-xs text-slate-500 italic py-2 text-center">{column.emptyText}</p> : children}
      </div>
    </div>
  );
};

const DraggablePlayer: React.FC<{
  player: PlayerAttendanceItem;
  column: ColumnConfig;
  onAction: (playerId: number, status: AttendanceStatus) => void;
}> = ({ player, column, onAction }) => {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: player.id });

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      className={`touch-manipulation select-none [-webkit-touch-callout:none] cursor-grab active:cursor-grabbing ${isDragging ? 'opacity-30' : ''}`}
    >
      <PlayerCard player={player} column={column} onAction={onAction} />
    </div>
  );
};

const PlayerCard: React.FC<{
  player: PlayerAttendanceItem;
  column: ColumnConfig;
  onAction?: (playerId: number, status: AttendanceStatus) => void;
  isOverlay?: boolean;
}> = ({ player: p, column, onAction, isOverlay = false }) => {
  const overlayClass = isOverlay ? 'shadow-2xl ring-2 ring-emerald-500/40 cursor-grabbing' : '';

  if (column.status === 'confirmed') {
    return (
      <div className={`flex items-center justify-between p-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-emerald-500/30 transition text-xs ${overlayClass}`}>
        <div className="flex items-center gap-2">
          <Avatar name={p.name} dorsal={p.dorsal} photoUrl={p.photoUrl} size="sm" />
          <div>
            <span className="font-bold text-white block">{p.name}</span>
            <span className="text-[10px] text-slate-400">{p.position}</span>
          </div>
        </div>
        <button
          onClick={() => onAction?.(p.id, 'declined')}
          title="Cambiar a baja"
          className="text-slate-500 hover:text-rose-400 p-1"
        >
          ✕
        </button>
      </div>
    );
  }

  if (column.status === 'doubtful') {
    return (
      <div className={`flex items-center justify-between p-2 rounded-xl bg-slate-900 border border-slate-800 text-xs ${overlayClass}`}>
        <div className="flex items-center gap-2">
          <Avatar name={p.name} dorsal={p.dorsal} photoUrl={p.photoUrl} size="sm" />
          <div>
            <span className="font-bold text-white block">{p.name}</span>
            <span className="text-[10px] text-amber-400/80">Por confirmar</span>
          </div>
        </div>
        <button
          onClick={() => onAction?.(p.id, 'confirmed')}
          title="Pasar a confirmado"
          className="text-emerald-400 hover:text-emerald-300 font-bold px-1.5 py-0.5 bg-emerald-500/10 rounded"
        >
          ✓ Voy
        </button>
      </div>
    );
  }

  return (
    <div className={`flex items-center justify-between p-2 rounded-xl bg-slate-900/60 border border-slate-800 text-xs ${isOverlay ? overlayClass : 'opacity-75'}`}>
      <div className="flex items-center gap-2">
        <Avatar name={p.name} dorsal={p.dorsal} photoUrl={p.photoUrl} size="sm" />
        <span className="text-slate-300">{p.name}</span>
      </div>
      <button
        onClick={() => onAction?.(p.id, 'confirmed')}
        title="Pasar a confirmado"
        className="text-emerald-400 hover:text-emerald-300 text-[10px] font-bold"
      >
        + Sumar
      </button>
    </div>
  );
};
