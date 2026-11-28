import React, { useState } from 'react';
import { Button } from '../atoms/Button';
import { Badge } from '../atoms/Badge';
import { AttendanceStatusCounters } from '../molecules/AttendanceStatusCounters';

export interface AttendanceCardProps {
  matchOpponent: string;
  matchDate: string;
  location: string;
}

export const AttendanceCard: React.FC<AttendanceCardProps> = ({
  matchOpponent,
  matchDate,
  location,
}) => {
  const [status, setStatus] = useState<'confirmed' | 'doubtful' | 'declined' | null>(null);
  const [count, setCount] = useState({ confirmed: 9, doubtful: 2, declined: 1 });

  const handleSelect = (newStatus: 'confirmed' | 'doubtful' | 'declined') => {
    if (status === newStatus) return;

    setCount((prev) => {
      const next = { ...prev };
      if (status) next[status]--;
      next[newStatus]++;
      return next;
    });

    setStatus(newStatus);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl text-white">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <Badge variant="emerald" className="mb-2">
            Próxima Convocatoria
          </Badge>
          <h3 className="text-xl font-bold">vs {matchOpponent}</h3>
          <p className="text-sm text-slate-400 mt-1 flex items-center gap-2">
            <span>📅 {matchDate}</span>
            <span>•</span>
            <span>📍 {location}</span>
          </p>
        </div>
        <AttendanceStatusCounters
          confirmed={count.confirmed}
          doubtful={count.doubtful}
          declined={count.declined}
        />
      </div>

      <div className="mt-5">
        <label className="block text-sm font-medium text-slate-300 mb-2">
          ¿Vas a venir a este partido?
        </label>
        <div className="grid grid-cols-3 gap-3">
          <Button
            type="button"
            variant="emerald"
            isActive={status === 'confirmed'}
            onClick={() => handleSelect('confirmed')}
          >
            <span>⚽</span> Voy
          </Button>
          <Button
            type="button"
            variant="amber"
            isActive={status === 'doubtful'}
            onClick={() => handleSelect('doubtful')}
          >
            <span>🤔</span> Duda
          </Button>
          <Button
            type="button"
            variant="rose"
            isActive={status === 'declined'}
            onClick={() => handleSelect('declined')}
          >
            <span>❌</span> No puedo
          </Button>
        </div>
        {status && (
          <p className="text-xs text-emerald-400 mt-3 text-center">
            ✓ Tu estado ha sido guardado para este partido.
          </p>
        )}
      </div>
    </div>
  );
};

export default AttendanceCard;
