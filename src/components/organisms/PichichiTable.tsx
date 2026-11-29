import React from 'react';
import { Avatar } from '../atoms/Avatar';

export interface ScorerItem {
  playerId: number;
  name: string;
  nickname?: string | null;
  dorsal: number;
  position: string;
  photoUrl?: string | null;
  totalGoals: number;
}

export interface PichichiTableProps {
  scorers: ScorerItem[];
  maxItems?: number;
  showViewAllLink?: boolean;
}

export const PichichiTable: React.FC<PichichiTableProps> = ({
  scorers,
  maxItems,
  showViewAllLink = false,
}) => {
  const displayedScorers = maxItems ? scorers.slice(0, maxItems) : scorers;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 shadow-xl flex flex-col justify-between h-full sm:p-6">
      <div>
        <div className="mb-4 flex flex-col items-start gap-2 border-b border-slate-800 pb-4 min-[360px]:flex-row min-[360px]:items-center min-[360px]:justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🏆</span>
            <div>
              <h3 className="text-xl font-black text-white">
                {maxItems ? `Top ${maxItems} Pichichis` : 'Tabla Completa de Pichichis'}
              </h3>
              <span className="text-xs text-slate-400">
                Goleadores Fútbol Sala • Peña XIII
              </span>
            </div>
          </div>
          <span className="whitespace-nowrap text-xs font-bold text-amber-400 bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20">
            {maxItems ? `Top ${maxItems}` : 'Temporada'}
          </span>
        </div>

        <div className="space-y-2">
          {displayedScorers.length === 0 ? (
            <p className="text-center text-xs text-slate-500 py-6">
              Aún no hay goles registrados esta temporada.
            </p>
          ) : (
            displayedScorers.map((scorer, index) => {
              const isFirst = index === 0;
              const isSecond = index === 1;
              const isThird = index === 2;

              let rankBadge = (
                <span className="w-6 h-6 rounded-full bg-slate-800 text-slate-400 font-bold text-xs flex items-center justify-center">
                  {index + 1}
                </span>
              );

              if (isFirst) {
                rankBadge = (
                  <span className="w-6 h-6 rounded-full bg-amber-400 text-slate-950 font-black text-xs flex items-center justify-center shadow-lg shadow-amber-400/40">
                    🥇
                  </span>
                );
              } else if (isSecond) {
                rankBadge = (
                  <span className="w-6 h-6 rounded-full bg-slate-300 text-slate-950 font-black text-xs flex items-center justify-center">
                    🥈
                  </span>
                );
              } else if (isThird) {
                rankBadge = (
                  <span className="w-6 h-6 rounded-full bg-amber-700 text-white font-black text-xs flex items-center justify-center">
                    🥉
                  </span>
                );
              }

              return (
                <div
                  key={scorer.playerId}
                  className={`flex items-center justify-between gap-2 rounded-2xl border p-2.5 transition sm:gap-3 sm:p-3 ${
                    isFirst
                      ? 'bg-amber-500/10 border-amber-500/30'
                      : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700'
                  }`}
                >
                  <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
                    {rankBadge}
                    <Avatar name={scorer.name} dorsal={scorer.dorsal} photoUrl={scorer.photoUrl} size="sm" />
                    <div className="min-w-0">
                      <div className="flex flex-col items-start gap-0.5 sm:flex-row sm:items-center sm:gap-2">
                        <span className="max-w-full truncate font-bold text-sm text-white">{scorer.name}</span>
                        {scorer.nickname && (
                          <span className="max-w-full truncate text-xs italic text-emerald-400">"{scorer.nickname}"</span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400 uppercase font-medium">
                        {scorer.position}
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col items-end sm:flex-row sm:items-center sm:gap-2">
                    <span className="text-lg font-black text-emerald-400 font-mono">
                      {scorer.totalGoals}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">
                      {scorer.totalGoals === 1 ? 'gol' : 'goles'}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {showViewAllLink && (
        <div className="mt-4 pt-4 border-t border-slate-800/80 text-center">
          <a
            href="/pichichi"
            className="text-xs font-bold text-emerald-400 hover:text-emerald-300 hover:underline transition inline-flex items-center gap-1"
          >
            Ver tabla completa de goleadores ({scorers.length} jugadores) →
          </a>
        </div>
      )}
    </div>
  );
};
