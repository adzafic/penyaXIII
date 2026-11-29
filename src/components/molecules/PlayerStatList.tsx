import React from 'react';
import { StatBar } from '../atoms/StatBar';
import { PLAYER_ATTRIBUTES, type PlayerAttributeValues } from '../../utils/playerAttributes';

export type PlayerStats = PlayerAttributeValues;

export interface PlayerStatListProps {
  stats: PlayerStats;
  surveyStats?: Partial<PlayerStats>;
  surveyCount?: number;
  compact?: boolean; // Sin cabecera ni wrapper, solo las barras
}

function average(stats: PlayerStats): number {
  const total = PLAYER_ATTRIBUTES.reduce((sum, attr) => sum + stats[attr.key], 0);
  return total / PLAYER_ATTRIBUTES.length;
}

export const PlayerStatList: React.FC<PlayerStatListProps> = ({
  stats,
  surveyStats,
  surveyCount = 0,
  compact = false,
}) => {
  const avg = average(stats).toFixed(1);
  const hasSurvey = surveyCount > 0 && surveyStats;
  const surveyAvg = hasSurvey ? average(surveyStats as PlayerStats).toFixed(1) : null;

  const bars = (
    <div className="space-y-3">
      {PLAYER_ATTRIBUTES.map(({ key, label }) => (
        <StatBar
          key={key}
          label={label}
          value={stats[key]}
          surveyValue={surveyStats?.[key]}
          surveyCount={surveyCount}
        />
      ))}
    </div>
  );

  if (compact) {
    return bars;
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-800 gap-3">
        <div>
          <span className="text-xs uppercase tracking-wider font-semibold text-slate-400 block">
            Atributos del jugador
          </span>
          <span className="text-2xl font-black text-white">Perfil FIFA</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="bg-emerald-500/10 border border-emerald-500/30 px-3.5 py-1.5 rounded-xl text-center min-w-[72px]">
            <span className="text-2xl font-black text-emerald-400">{avg}</span>
            <span className="text-[10px] uppercase block font-bold text-emerald-300">BASE</span>
          </div>
          {surveyAvg && (
            <div className="bg-sky-500/10 border border-sky-500/30 px-3.5 py-1.5 rounded-xl text-center min-w-[72px]">
              <span className="text-2xl font-black text-sky-400">{surveyAvg}</span>
              <span className="text-[10px] uppercase block font-bold text-sky-300">
                PEÑA · {surveyCount}
              </span>
            </div>
          )}
        </div>
      </div>
      {bars}
      <p className="text-[11px] text-slate-500 mt-4">
        {hasSurvey
          ? `👥 Media anónima de la peña basada en ${surveyCount} ${surveyCount === 1 ? 'valoración' : 'valoraciones'}. La marca blanca en cada barra indica la media de la peña.`
          : 'Aún no hay valoraciones anónimas de la peña para este jugador.'}
      </p>
    </div>
  );
};
