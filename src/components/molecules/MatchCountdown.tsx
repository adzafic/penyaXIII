import React, { useEffect, useState } from 'react';

export interface MatchCountdownProps {
  targetDate: string; // ISO string or parsable date
  matchTitle?: string;
}

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

export const MatchCountdown: React.FC<MatchCountdownProps> = ({
  targetDate,
  matchTitle = 'Próximo Partido',
}) => {
  const calculateTime = (): TimeRemaining => {
    const diff = new Date(targetDate).getTime() - new Date().getTime();

    if (diff <= 0) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
    }

    return {
      days: Math.floor(diff / (1000 * 60 * 60 * 24)),
      hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((diff / 1000 / 60) % 60),
      seconds: Math.floor((diff / 1000) % 60),
      isPast: false,
    };
  };

  const [timeLeft, setTimeLeft] = useState<TimeRemaining>(calculateTime);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateTime());
    }, 1000);

    return () => clearInterval(timer);
  }, [targetDate]);

  return (
    <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 rounded-2xl p-5 shadow-xl">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
            {matchTitle}
          </span>
        </div>
        <span className="text-xs text-slate-400 font-medium">Viernes • 20:30h (1h)</span>
      </div>

      {timeLeft.isPast ? (
        <div className="text-center py-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
          <span className="text-emerald-400 font-bold text-sm">
            ⚽ ¡Es la hora del partido! A rodar el balón.
          </span>
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-2 sm:gap-3 text-center">
          <div className="bg-slate-800/80 rounded-xl p-2.5 sm:p-3 border border-slate-700/50">
            <span className="block text-2xl sm:text-3xl font-black text-white font-mono">
              {String(timeLeft.days).padStart(2, '0')}
            </span>
            <span className="text-[10px] sm:text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Días
            </span>
          </div>
          <div className="bg-slate-800/80 rounded-xl p-2.5 sm:p-3 border border-slate-700/50">
            <span className="block text-2xl sm:text-3xl font-black text-emerald-400 font-mono">
              {String(timeLeft.hours).padStart(2, '0')}
            </span>
            <span className="text-[10px] sm:text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Horas
            </span>
          </div>
          <div className="bg-slate-800/80 rounded-xl p-2.5 sm:p-3 border border-slate-700/50">
            <span className="block text-2xl sm:text-3xl font-black text-teal-400 font-mono">
              {String(timeLeft.minutes).padStart(2, '0')}
            </span>
            <span className="text-[10px] sm:text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Min
            </span>
          </div>
          <div className="bg-slate-800/80 rounded-xl p-2.5 sm:p-3 border border-slate-700/50">
            <span className="block text-2xl sm:text-3xl font-black text-amber-400 font-mono">
              {String(timeLeft.seconds).padStart(2, '0')}
            </span>
            <span className="text-[10px] sm:text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Seg
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
