import React from 'react';
import { TeamBadge } from '../atoms/TeamBadge';

export interface HeadToHeadStats {
  yellowWins: number;
  blueWins: number;
  draws: number;
  yellowGoals: number;
  blueGoals: number;
  totalMatches: number;
}

export const TeamScoreboardMolecule: React.FC<HeadToHeadStats> = ({
  yellowWins,
  blueWins,
  draws,
  yellowGoals,
  blueGoals,
  totalMatches,
}) => {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl relative overflow-hidden h-full flex flex-col">
      <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="flex items-center justify-between mb-6">
        <div>
          <span className="text-xs uppercase tracking-wider font-bold text-slate-400 block">
            Histórico Permanente
          </span>
          <h3 className="text-xl sm:text-2xl font-black text-white">Amarillo vs Azul</h3>
        </div>
        <div className="bg-slate-800/80 px-3 py-1 rounded-full text-xs font-bold text-slate-300 border border-slate-700">
          {totalMatches} {totalMatches === 1 ? 'partido' : 'partidos'}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 text-center flex-1">
        {/* Equipo Amarillo */}
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-6 flex flex-col items-center justify-center">
          <TeamBadge team="yellow" size="sm" className="mb-3" />
          <div className="text-5xl sm:text-6xl font-black text-amber-400 mt-1">
            {yellowWins}
          </div>
          <span className="text-xs font-bold text-amber-300/80 uppercase tracking-wider mt-2">
            Victorias
          </span>
          <div className="mt-4 pt-4 border-t border-amber-500/20 w-full flex justify-around text-xs">
            <div>
              <span className="block font-black text-white text-base">{yellowGoals}</span>
              <span className="text-[10px] text-slate-400 uppercase">Goles</span>
            </div>
            <div>
              <span className="block font-black text-white text-base">
                {totalMatches > 0 ? ((yellowGoals / totalMatches)).toFixed(1) : '0'}
              </span>
              <span className="text-[10px] text-slate-400 uppercase">Goles/P</span>
            </div>
          </div>
        </div>

        {/* Equipo Azul */}
        <div className="bg-blue-500/10 border border-blue-500/20 rounded-2xl p-6 flex flex-col items-center justify-center">
          <TeamBadge team="blue" size="sm" className="mb-3" />
          <div className="text-5xl sm:text-6xl font-black text-blue-400 mt-1">
            {blueWins}
          </div>
          <span className="text-xs font-bold text-blue-300/80 uppercase tracking-wider mt-2">
            Victorias
          </span>
          <div className="mt-4 pt-4 border-t border-blue-500/20 w-full flex justify-around text-xs">
            <div>
              <span className="block font-black text-white text-base">{blueGoals}</span>
              <span className="text-[10px] text-slate-400 uppercase">Goles</span>
            </div>
            <div>
              <span className="block font-black text-white text-base">
                {totalMatches > 0 ? ((blueGoals / totalMatches)).toFixed(1) : '0'}
              </span>
              <span className="text-[10px] text-slate-400 uppercase">Goles/P</span>
            </div>
          </div>
        </div>
      </div>

      {draws > 0 && (
        <div className="text-center text-xs text-slate-400 mt-4">
          🤝 Empates registrados: <span className="font-bold text-white">{draws}</span>
        </div>
      )}
    </div>
  );
};
