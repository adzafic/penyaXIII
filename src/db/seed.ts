import { db, client } from './index';
import { players, matches, matchAttendance } from './schema';

async function seed() {
  console.log('🌱 Sembrando datos iniciales del equipo...');

  try {
    // 1. Limpiar datos previos si existen
    await db.delete(matchAttendance);
    await db.delete(matches);
    await db.delete(players);

    // 2. Insertar plantilla de jugadores
    const insertedPlayers = await db
      .insert(players)
      .values([
        { name: 'David García', nickname: 'El Muro', dorsal: 1, position: 'Portero' },
        { name: 'Javier Navarro', nickname: 'Javi', dorsal: 3, position: 'Defensa' },
        { name: 'Marc Soler', nickname: 'Capi', dorsal: 4, position: 'Defensa' },
        { name: 'Sergio Ramos', nickname: 'Checho', dorsal: 5, position: 'Defensa' },
        { name: 'Lucas Vázquez', nickname: 'Luquitas', dorsal: 6, position: 'Centrocampista' },
        { name: 'Pablo Ruiz', nickname: 'Mago', dorsal: 8, position: 'Centrocampista' },
        { name: 'Adrián Gómez', nickname: 'Adri', dorsal: 10, position: 'Centrocampista' },
        { name: 'Álvaro Martín', nickname: 'Torpedo', dorsal: 9, position: 'Delantero' },
        { name: 'Mateo Fernández', nickname: 'Bala', dorsal: 11, position: 'Delantero' },
      ])
      .returning();

    console.log(`✅ ${insertedPlayers.length} jugadores creados.`);

    // 3. Insertar próximos partidos y pasados
    const now = new Date();
    const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const lastWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const insertedMatches = await db
      .insert(matches)
      .values([
        {
          opponent: 'CD Los Halcones',
          matchDate: lastWeek,
          location: 'Campo Municipal Anexo 1',
          isHome: true,
          status: 'finished',
          goalsTeam: 3,
          goalsOpponent: 2,
          notes: 'Gran remontada en la segunda parte.',
        },
        {
          opponent: 'Atlético del Barrio',
          matchDate: nextWeek,
          location: 'Polideportivo Norte, Campo 2',
          isHome: false,
          status: 'scheduled',
          goalsTeam: 0,
          goalsOpponent: 0,
          notes: 'Llegar 30 minutos antes para calentar.',
        },
      ])
      .returning();

    console.log(`✅ ${insertedMatches.length} partidos creados.`);

    // 4. Asistencia de prueba para el próximo partido
    const upcomingMatch = insertedMatches.find((m) => m.status === 'scheduled');
    if (upcomingMatch) {
      await db.insert(matchAttendance).values(
        insertedPlayers.slice(0, 6).map((player) => ({
          matchId: upcomingMatch.id,
          playerId: player.id,
          status: 'confirmed',
        }))
      );
      console.log('✅ Convocatoria inicial registrada.');
    }

    console.log('🎉 Seed completado con éxito!');
  } catch (error) {
    console.error('❌ Error sembrando la base de datos:', error);
  } finally {
    await client.end();
  }
}

seed();
