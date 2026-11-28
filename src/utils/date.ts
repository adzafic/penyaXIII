// Helper para calcular el próximo viernes a las 20:30h
export function getNextFriday2030(from: Date = new Date()): Date {
  const d = new Date(from);
  const day = d.getDay(); // 0: Dom, 1: Lun, 2: Mar, 3: Mie, 4: Jue, 5: Vie, 6: Sab
  let daysUntilFriday = (5 - day + 7) % 7;

  // Si hoy es viernes pero ya pasaron las 21:30, el siguiente viernes es en 7 días
  if (day === 5 && (d.getHours() > 21 || (d.getHours() === 21 && d.getMinutes() > 30))) {
    daysUntilFriday = 7;
  } else if (daysUntilFriday === 0 && d.getHours() < 20) {
    daysUntilFriday = 0;
  } else if (daysUntilFriday === 0) {
    daysUntilFriday = 7;
  }

  const target = new Date(d);
  target.setDate(d.getDate() + daysUntilFriday);
  target.setHours(20, 30, 0, 0);
  return target;
}
