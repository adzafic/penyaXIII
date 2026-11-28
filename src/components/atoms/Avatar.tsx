import React, { useState } from 'react';

export interface AvatarProps {
  name: string;
  dorsal?: number;
  photoUrl?: string | null;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  team?: 'yellow' | 'blue' | null;
  showDorsalBadge?: boolean;
  className?: string;
}

// Helper para extraer las iniciales de un nombre (ej. "David García" -> "DG")
export function getInitials(fullName: string): string {
  if (!fullName) return '';
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export const Avatar: React.FC<AvatarProps> = ({
  name,
  dorsal,
  photoUrl,
  size = 'md',
  team,
  showDorsalBadge = false,
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);

  const sizeClasses = {
    xs: 'w-7 h-7 text-[10px]',
    sm: 'w-8 h-8 text-xs',
    md: 'w-11 h-11 text-sm',
    lg: 'w-16 h-16 text-xl',
    xl: 'w-24 h-24 sm:w-28 sm:h-28 text-3xl font-black',
  };

  const ringClasses =
    team === 'yellow'
      ? 'ring-2 ring-amber-400 shadow-md shadow-amber-400/20'
      : team === 'blue'
        ? 'ring-2 ring-blue-400 shadow-md shadow-blue-400/20'
        : 'ring-1 ring-slate-700/80';

  const initials = getInitials(name);

  // Paleta de gradientes sutiles para los círculos de iniciales
  const hasPhoto = Boolean(photoUrl && !imgError);

  return (
    <div className={`relative inline-flex shrink-0 ${className}`}>
      <div
        className={`relative inline-flex items-center justify-center rounded-full overflow-hidden shrink-0 select-none ${ringClasses} ${sizeClasses[size]} ${hasPhoto
            ? 'bg-slate-900'
            : 'bg-gradient-to-br from-slate-800 to-slate-900 text-emerald-400 font-extrabold tracking-wider border border-slate-700/70 shadow-inner'
          }`}
      >
        {hasPhoto ? (
          <img
            src={photoUrl!}
            alt={name}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover rounded-full"
          />
        ) : (
          <span>{initials}</span>
        )}
      </div>

      {/* Badge opcional de dorsal */}
      {showDorsalBadge && dorsal !== undefined && (
        <span
          className={`absolute -bottom-1 -right-1 rounded-full px-1.5 py-0.2 text-[10px] font-black border leading-tight ${team === 'yellow'
              ? 'bg-amber-400 text-slate-950 border-amber-300'
              : team === 'blue'
                ? 'bg-blue-500 text-white border-blue-400'
                : 'bg-slate-800 text-emerald-400 border-slate-700'
            }`}
        >
          #{dorsal}
        </span>
      )}
    </div>
  );
};
