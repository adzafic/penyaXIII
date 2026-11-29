import type { PlayerAttendanceItem } from '../components/organisms/AttendanceManager';

export function balanceFutsalTeams(players: PlayerAttendanceItem[]): {
  yellow: PlayerAttendanceItem[];
  blue: PlayerAttendanceItem[];
} {
  const rated = players.map((p) => ({
    ...p,
    overall: (p.shooting + p.passing + p.stamina + p.vision + p.positioning + p.dribbling) / 6,
  }));

  const por = rated.filter((p) => p.position === 'Portero').sort((a, b) => b.overall - a.overall);
  const def = rated
    .filter((p) => p.position === 'Cierre' || p.position === 'Defensa')
    .sort((a, b) => b.overall - a.overall);
  const med = rated
    .filter((p) => p.position === 'Ala' || p.position === 'Centrocampista')
    .sort((a, b) => b.overall - a.overall);
  const del = rated
    .filter((p) => p.position === 'Pívot' || p.position === 'Delantero')
    .sort((a, b) => b.overall - a.overall);

  const yellow: PlayerAttendanceItem[] = [];
  const blue: PlayerAttendanceItem[] = [];

  const distribute = (group: typeof rated) => {
    group.forEach((p) => {
      const sumY = yellow.reduce(
        (acc, x) =>
          acc + (x.shooting + x.passing + x.stamina + x.vision + x.positioning + x.dribbling) / 6,
        0
      );
      const sumB = blue.reduce(
        (acc, x) =>
          acc + (x.shooting + x.passing + x.stamina + x.vision + x.positioning + x.dribbling) / 6,
        0
      );

      if (yellow.length < blue.length) yellow.push(p);
      else if (blue.length < yellow.length) blue.push(p);
      else if (sumY <= sumB) yellow.push(p);
      else blue.push(p);
    });
  };

  distribute(por);
  distribute(def);
  distribute(med);
  distribute(del);

  return { yellow, blue };
}
