import React from 'react';

export interface AttendanceStatusCountersProps {
  confirmed: number;
  doubtful: number;
  declined: number;
}

export const AttendanceStatusCounters: React.FC<AttendanceStatusCountersProps> = ({
  confirmed,
  doubtful,
  declined,
}) => {
  return (
    <div className="flex items-center gap-3 bg-slate-800/80 px-4 py-2 rounded-xl text-sm font-medium">
      <span className="text-emerald-400 font-bold">{confirmed}</span> van
      <span className="text-slate-600">|</span>
      <span className="text-amber-400 font-bold">{doubtful}</span> duda
      <span className="text-slate-600">|</span>
      <span className="text-rose-400 font-bold">{declined}</span> baja
    </div>
  );
};
