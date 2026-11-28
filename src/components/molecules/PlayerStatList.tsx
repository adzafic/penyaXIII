import React from 'react';
import { StatBar } from '../atoms/StatBar';

export interface PlayerStats {
  shooting: number;
  passing: number;
  stamina: number;
  vision: number;
  positioning: number;
  dribbling: number;
}

export interface PlayerStatListProps {
  stats: PlayerStats;
  surveyStats?: Partial<PlayerStats>;
  compact?: boolean; // Sin cabecera ni wrapper, solo las barras
}

export const PlayerStatList: React.FC<PlayerStatListProps> = ({
  stats,
  surveyStats = {},
  compact = false,
}) => {
  const avg = (
    (stats.shooting +
      stats.passing +
      stats.stamina +
      stats.vision +
      stats.positioning +
      stats.dribbling) /
    6
  ).toFixed(1);

  const bars = (
    <div className="space-y-3">
      <StatBar label="Chute" value={stats.shooting} surveyValue={surveyStats.shooting} />
      <StatBar label="Pase" value={stats.passing} surveyValue={surveyStats.passing} />
      <StatBar label="Resistencia" value={stats.stamina} surveyValue={surveyStats.stamina} />
      <StatBar label="Visión de Juego" value={stats.vision} surveyValue={surveyStats.vision} />
      <StatBar label="Posicionamiento" value={stats.positioning} surveyValue={surveyStats.positioning} />
      <StatBar label="Regateador" value={stats.dribbling} surveyValue={surveyStats.dribbling} />
    </div>
  );

  if (compact) {
    return bars;
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-800">
        <div>
          <span className="text-xs uppercase tracking-wider font-semibold text-slate-400 block">
            Media Global
          </span>
          <span className="text-2xl font-black text-white">Atributos FIFA</span>
        </div>
        <div className="bg-emerald-500/10 border border-emerald-500/30 px-3.5 py-1.5 rounded-xl text-center">
          <span className="text-2xl font-black text-emerald-400">{avg}</span>
          <span className="text-[10px] uppercase block font-bold text-emerald-300">MEDIA</span>
        </div>
      </div>
      {bars}
    </div>
  );
};
