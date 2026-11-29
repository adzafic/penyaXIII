import React, { useEffect, useMemo, useState } from 'react';
import { PLAYER_ATTRIBUTES, type PlayerAttributeKey, type PlayerAttributeValues } from '../../utils/playerAttributes';

export interface PlayerRatingFormProps {
  playerId: number;
  initialAverages?: Partial<PlayerAttributeValues>;
  initialCount?: number;
  onSubmitted?: (data: { averages: PlayerAttributeValues; ratingCount: number }) => void;
}

const DEFAULT_VALUE = 5;

function buildInitialValues(): PlayerAttributeValues {
  return {
    shooting: DEFAULT_VALUE,
    passing: DEFAULT_VALUE,
    stamina: DEFAULT_VALUE,
    vision: DEFAULT_VALUE,
    positioning: DEFAULT_VALUE,
    dribbling: DEFAULT_VALUE,
  };
}

export const PlayerRatingForm: React.FC<PlayerRatingFormProps> = ({
  playerId,
  initialAverages,
  initialCount = 0,
  onSubmitted,
}) => {
  const storageKey = useMemo(() => `penya:player-rating:${playerId}`, [playerId]);
  const [values, setValues] = useState<PlayerAttributeValues>(buildInitialValues);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ratingCount, setRatingCount] = useState(initialCount);

  useEffect(() => {
    try {
      setSubmitted(localStorage.getItem(storageKey) === '1');
    } catch {
      // localStorage may be unavailable; ignore
    }
  }, [storageKey]);

  useEffect(() => {
    setRatingCount(initialCount);
  }, [initialCount]);

  const handleChange = (key: PlayerAttributeKey, next: number) => {
    setValues((prev) => ({ ...prev, [key]: next }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch(`/api/players/${playerId}/rate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(data?.error || 'No se pudo guardar la valoración');
      }

      try {
        localStorage.setItem(storageKey, '1');
      } catch {
        // ignore
      }

      setSubmitted(true);
      if (typeof data?.ratingCount === 'number') setRatingCount(data.ratingCount);
      if (data?.averages) {
        onSubmitted?.({ averages: data.averages, ratingCount: data.ratingCount });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error inesperado');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="bg-slate-900 border border-emerald-500/30 rounded-2xl p-5 shadow-lg">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center text-lg shrink-0">
            ✓
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Gracias por tu valoración</h3>
            <p className="text-sm text-slate-400 mt-1">
              Tu voto anónimo se ha sumado a la media de la peña{ratingCount > 0 ? ` (${ratingCount} valoraciones)` : ''}.
            </p>
            <p className="text-[11px] text-slate-500 mt-2">No se guarda quién ha votado.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
      <div className="mb-4">
        <h3 className="text-lg font-bold text-white">Valora a este jugador</h3>
        <p className="text-xs text-slate-400 mt-1">
          Votación anónima. Puntúa cada atributo del 1 al 10; no se guarda quién vota.
        </p>
      </div>

      <div className="space-y-4">
        {PLAYER_ATTRIBUTES.map(({ key, label }) => {
          const value = values[key];
          return (
            <div key={key}>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <label htmlFor={`rating-${playerId}-${key}`} className="text-slate-300 font-medium">
                  {label}
                </label>
                <span className="font-black text-emerald-400 tabular-nums">{value}/10</span>
              </div>
              <input
                id={`rating-${playerId}-${key}`}
                type="range"
                min={1}
                max={10}
                step={1}
                value={value}
                onChange={(e) => handleChange(key, Number(e.target.value))}
                className="w-full accent-emerald-500 h-2 bg-slate-800 rounded-lg cursor-pointer"
                disabled={submitting}
              />
              <div className="flex justify-between text-[10px] text-slate-500 mt-0.5 px-0.5">
                <span>1</span>
                <span>10</span>
              </div>
            </div>
          );
        })}
      </div>

      {error && (
        <div className="mt-4 text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2">
          {error}
        </div>
      )}

      <div className="mt-5 flex items-center justify-between gap-3">
        <p className="text-[11px] text-slate-500">
          {initialAverages ? 'Tu voto actualizará la media anónima.' : 'Sé justo: la media la ve toda la peña.'}
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold text-sm hover:bg-emerald-400 disabled:opacity-60 disabled:cursor-not-allowed transition"
        >
          {submitting ? 'Enviando...' : 'Enviar valoración anónima'}
        </button>
      </div>
    </form>
  );
};
