import React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'emerald' | 'amber' | 'rose' | 'yellow' | 'blue' | 'default';
  isActive?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'default',
  isActive = false,
  className = '',
  ...props
}) => {
  const baseStyles =
  'py-2.5 px-4 rounded-xl font-semibold text-sm transition-all duration-200 cursor-pointer flex items-center justify-center gap-2';

  const variants = {
    emerald: isActive
      ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30 ring-2 ring-emerald-400'
      : 'bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white',
    amber: isActive
      ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/30 ring-2 ring-amber-400'
      : 'bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white',
    rose: isActive
      ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/30 ring-2 ring-rose-400'
      : 'bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white',
    yellow: isActive
      ? 'bg-amber-400 text-slate-950 font-bold shadow-lg shadow-amber-400/30 ring-2 ring-amber-300'
      : 'bg-slate-800 hover:bg-slate-700 text-amber-300 hover:text-amber-200',
    blue: isActive
      ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30 ring-2 ring-blue-400'
      : 'bg-slate-800 hover:bg-slate-700 text-blue-300 hover:text-blue-200',
    default: 'bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white',
  };

  return (
    <button className={`${baseStyles} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
};
