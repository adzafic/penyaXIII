import React from 'react';

export interface TeamBadgeProps {
  team: 'yellow' | 'blue';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  shortLabelOnMobile?: boolean;
}

export const TeamBadge: React.FC<TeamBadgeProps> = ({
  team,
  size = 'md',
  className = '',
  shortLabelOnMobile = false,
}) => {
  const isYellow = team === 'yellow';

  const sizeClasses = {
    sm: 'text-xs px-2.5 py-0.5',
    md: 'text-xs px-3 py-1 font-bold',
    lg: 'text-sm px-4 py-1.5 font-extrabold',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full uppercase tracking-wider border shadow-sm ${
        isYellow
          ? 'bg-amber-400/15 text-amber-300 border-amber-400/40 shadow-amber-500/10'
          : 'bg-blue-500/15 text-blue-300 border-blue-500/40 shadow-blue-500/10'
      } ${sizeClasses[size]} ${className}`}
    >
      <span className={`h-2 w-2 shrink-0 rounded-full ${isYellow ? 'animate-pulse bg-amber-400' : 'animate-pulse bg-blue-400'}`} />
      {shortLabelOnMobile ? (
        <>
          <span className="sm:hidden">{isYellow ? 'Amarillo' : 'Azul'}</span>
          <span className="hidden sm:inline">{isYellow ? 'Equipo Amarillo' : 'Equipo Azul'}</span>
        </>
      ) : (
        isYellow ? 'Equipo Amarillo' : 'Equipo Azul'
      )}
    </span>
  );
};
