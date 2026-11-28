import React from 'react';

export interface StatBarProps {
  label: string;
  value: number; // 1 to 10
  surveyValue?: number; // Optional survey average
  max?: number;
}

export const StatBar: React.FC<StatBarProps> = ({
  label,
  value,
  surveyValue,
  max = 10,
}) => {
  const percentage = Math.min(Math.max((value / max) * 100, 10), 100);
  
  // Color based on rating (FIFA style)
  let barColor = 'bg-rose-500';
  let textColor = 'text-rose-400';
  if (value >= 8) {
    barColor = 'bg-emerald-500';
    textColor = 'text-emerald-400';
  } else if (value >= 6) {
    barColor = 'bg-teal-500';
    textColor = 'text-teal-400';
  } else if (value >= 5) {
    barColor = 'bg-amber-500';
    textColor = 'text-amber-400';
  }

  return (
    <div className="space-y-1">
      <div className="flex justify-between items-center text-xs">
        <span className="text-slate-300 font-medium">{label}</span>
        <div className="flex items-center gap-1.5">
          {surveyValue !== undefined && surveyValue !== value && (
            <span className="text-[10px] text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded" title="Media peña">
              👥 {surveyValue.toFixed(1)}
            </span>
          )}
          <span className={`font-black text-sm ${textColor}`}>
            {value}
            <span className="text-[10px] text-slate-500 font-normal">/10</span>
          </span>
        </div>
      </div>
      <div className="w-full bg-slate-800/80 rounded-full h-2 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${barColor}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};
