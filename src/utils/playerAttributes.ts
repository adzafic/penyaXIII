export const PLAYER_ATTRIBUTES = [
  { key: 'shooting', label: 'Chute' },
  { key: 'passing', label: 'Pase' },
  { key: 'stamina', label: 'Resistencia' },
  { key: 'vision', label: 'Visión de Juego' },
  { key: 'positioning', label: 'Posicionamiento' },
  { key: 'dribbling', label: 'Regateador' },
] as const;

export type PlayerAttributeKey = (typeof PLAYER_ATTRIBUTES)[number]['key'];

export type PlayerAttributeValues = Record<PlayerAttributeKey, number>;

export const ATTRIBUTE_KEYS = PLAYER_ATTRIBUTES.map((a) => a.key) as PlayerAttributeKey[];

export function clampRating(value: unknown): number | null {
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1 || n > 10) return null;
  return n;
}
