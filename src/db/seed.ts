import { db, client } from './index';
import { players, matches, matchAttendance, matchGoals, playerRatings } from './schema';
import { getNextFriday2030 } from '../utils/date';

async function seed() {
  console.log('🌱 Sembrando datos para Penya XIII Fútbol Sala (5 vs 5: 1 Portero + 4 de campo)...');

  try {
    // Limpiar datos existentes
    await db.delete(matchGoals);
    await db.delete(matchAttendance);
    await db.delete(playerRatings);
    await db.delete(matches);
    await db.delete(players);

    // 1. Insertar plantilla con posiciones de Fútbol Sala:
    // Portero, Cierre (Defensa), Ala (Medio), Pívot (Delantero)
    const insertedPlayers = await db
      .insert(players)
      .values([
        {
          name: 'David García',
          nickname: 'El Muro',
          dorsal: 1,
          position: 'Portero',
          shooting: 3,
          passing: 7,
          stamina: 8,
          vision: 7,
          positioning: 9,
          dribbling: 4,
        },
        {
          name: 'Carlos Benítez',
          nickname: 'Charlie',
          dorsal: 13,
          position: 'Portero',
          shooting: 2,
          passing: 6,
          stamina: 7,
          vision: 6,
          positioning: 8,
          dribbling: 3,
        },
        {
          name: 'Marc Soler',
          nickname: 'Capi',
          dorsal: 4,
          position: 'Cierre',
          shooting: 5,
          passing: 7,
          stamina: 9,
          vision: 8,
          positioning: 9,
          dribbling: 6,
        },
        {
          name: 'Javier Navarro',
          nickname: 'Javi',
          dorsal: 3,
          position: 'Cierre',
          shooting: 4,
          passing: 6,
          stamina: 8,
          vision: 6,
          positioning: 8,
          dribbling: 5,
        },
        {
          name: 'Sergio Ramos',
          nickname: 'Checho',
          dorsal: 5,
          position: 'Cierre',
          shooting: 6,
          passing: 6,
          stamina: 7,
          vision: 7,
          positioning: 8,
          dribbling: 5,
        },
        {
          name: 'Lucas Vázquez',
          nickname: 'Luquitas',
          dorsal: 6,
          position: 'Ala',
          shooting: 7,
          passing: 8,
          stamina: 9,
          vision: 7,
          positioning: 7,
          dribbling: 8,
        },
        {
          name: 'Pablo Ruiz',
          nickname: 'Mago',
          dorsal: 8,
          position: 'Ala',
          shooting: 8,
          passing: 9,
          stamina: 6,
          vision: 10,
          positioning: 8,
          dribbling: 9,
        },
        {
          name: 'Adrián Gómez',
          nickname: 'Adri',
          dorsal: 10,
          position: 'Ala',
          shooting: 8,
          passing: 8,
          stamina: 8,
          vision: 8,
          positioning: 7,
          dribbling: 9,
        },
        {
          name: 'Héctor Prieto',
          nickname: 'Pulmón',
          dorsal: 14,
          position: 'Ala',
          shooting: 6,
          passing: 7,
          stamina: 10,
          vision: 7,
          positioning: 8,
          dribbling: 6,
        },
        {
          name: 'Álvaro Martín',
          nickname: 'Torpedo',
          dorsal: 9,
          position: 'Pívot',
          shooting: 9,
          passing: 6,
          stamina: 7,
          vision: 6,
          positioning: 9,
          dribbling: 7,
        },
        {
          name: 'Mateo Fernández',
          nickname: 'Bala',
          dorsal: 11,
          position: 'Pívot',
          shooting: 8,
          passing: 7,
          stamina: 9,
          vision: 7,
          positioning: 7,
          dribbling: 9,
        },
        {
          name: 'Rubén Morales',
          nickname: 'Tanque',
          dorsal: 7,
          position: 'Pívot',
          shooting: 8,
          passing: 6,
          stamina: 8,
          vision: 6,
          positioning: 8,
          dribbling: 6,
        },
      ])
      .returning();

    console.log(`✅ ${insertedPlayers.length} jugadores de Fútbol Sala creados.`);

    // 2. Calificaciones de prueba
    await db.insert(playerRatings).values([
      {
        playerId: insertedPlayers[6].id, // Pablo Ruiz (Mago)
        shooting: 8,
        passing: 10,
        stamina: 6,
        vision: 10,
        positioning: 8,
        dribbling: 9,
      },
      {
        playerId: insertedPlayers[9].id, // Álvaro Martín (Torpedo)
        shooting: 9,
        passing: 6,
        stamina: 7,
        vision: 6,
        positioning: 9,
        dribbling: 7,
      },
    ]);

    // 3. Crear varios partidos anteriores (para mostrar el listado histórico de partidos)
    const d1 = new Date();
    d1.setDate(d1.getDate() - 7);
    d1.setHours(20, 30, 0, 0);

    const d2 = new Date();
    d2.setDate(d2.getDate() - 14);
    d2.setHours(20, 30, 0, 0);

    const d3 = new Date();
    d3.setDate(d3.getDate() - 21);
    d3.setHours(20, 30, 0, 0);

    const pastMatches = await db
      .insert(matches)
      .values([
        {
          title: 'Viernes Clásico Futsal',
          matchDate: d1,
          durationMinutes: 60,
          location: 'Pabellón Polideportivo, Pista 1',
          status: 'finished',
          goalsYellow: 6,
          goalsBlue: 5,
          notes: 'Remontada in extremis del equipo amarillo a falta de 2 minutos.',
        },
        {
          title: 'Derbi Semanal Peña XIII',
          matchDate: d2,
          durationMinutes: 60,
          location: 'Pabellón Polideportivo, Pista 1',
          status: 'finished',
          goalsYellow: 4,
          goalsBlue: 7,
          notes: 'Festival goleador del equipo azul con gran actuación de los alas.',
        },
        {
          title: 'Jornada Inaugural de Temporada',
          matchDate: d3,
          durationMinutes: 60,
          location: 'Pabellón Polideportivo, Pista 1',
          status: 'finished',
          goalsYellow: 5,
          goalsBlue: 5,
          notes: 'Empate de infarto con goles en el último segundo.',
        },
      ])
      .returning();

    // Goles acumulados para los partidos anteriores
    await db.insert(matchGoals).values([
      // Partido 1
      { matchId: pastMatches[0].id, playerId: insertedPlayers[9].id, team: 'yellow', goals: 3 }, // Álvaro (3)
      { matchId: pastMatches[0].id, playerId: insertedPlayers[6].id, team: 'yellow', goals: 2 }, // Pablo (2)
      { matchId: pastMatches[0].id, playerId: insertedPlayers[5].id, team: 'yellow', goals: 1 }, // Lucas (1)
      { matchId: pastMatches[0].id, playerId: insertedPlayers[10].id, team: 'blue', goals: 3 },  // Mateo (3)
      { matchId: pastMatches[0].id, playerId: insertedPlayers[11].id, team: 'blue', goals: 2 },  // Rubén (2)

      // Partido 2
      { matchId: pastMatches[1].id, playerId: insertedPlayers[9].id, team: 'yellow', goals: 2 }, // Álvaro (2)
      { matchId: pastMatches[1].id, playerId: insertedPlayers[2].id, team: 'yellow', goals: 1 }, // Marc (1)
      { matchId: pastMatches[1].id, playerId: insertedPlayers[7].id, team: 'yellow', goals: 1 }, // Adri (1)
      { matchId: pastMatches[1].id, playerId: insertedPlayers[10].id, team: 'blue', goals: 4 },  // Mateo (4)
      { matchId: pastMatches[1].id, playerId: insertedPlayers[11].id, team: 'blue', goals: 2 },  // Rubén (2)
      { matchId: pastMatches[1].id, playerId: insertedPlayers[8].id, team: 'blue', goals: 1 },   // Héctor (1)

      // Partido 3
      { matchId: pastMatches[2].id, playerId: insertedPlayers[9].id, team: 'yellow', goals: 2 }, // Álvaro (2)
      { matchId: pastMatches[2].id, playerId: insertedPlayers[6].id, team: 'yellow', goals: 2 }, // Pablo (2)
      { matchId: pastMatches[2].id, playerId: insertedPlayers[5].id, team: 'yellow', goals: 1 }, // Lucas (1)
      { matchId: pastMatches[2].id, playerId: insertedPlayers[10].id, team: 'blue', goals: 2 },  // Mateo (2)
      { matchId: pastMatches[2].id, playerId: insertedPlayers[11].id, team: 'blue', goals: 2 },  // Rubén (2)
      { matchId: pastMatches[2].id, playerId: insertedPlayers[4].id, team: 'blue', goals: 1 },   // Checho (1)
    ]);

    console.log('✅ Partidos históricos y goles sembrados.');

    // 4. Próximo partido programado
    const nextFriday = getNextFriday2030();
    const [upcoming] = await db
      .insert(matches)
      .values({
        title: 'Fútbol Sala Peña XIII (5 vs 5)',
        matchDate: nextFriday,
        durationMinutes: 60,
        location: 'Pabellón Polideportivo, Pista 1',
        status: 'scheduled',
        goalsYellow: 0,
        goalsBlue: 0,
        notes: 'Partido 5 vs 5 (4 de campo + 1 portero). Llevar peto amarillo los del equipo amarillo.',
      })
      .returning();

    // 10 confirmados (ideal 5 vs 5), 1 duda, 1 baja
    const attendances = [
      ...insertedPlayers.slice(0, 10).map((p) => ({
        matchId: upcoming.id,
        playerId: p.id,
        status: 'confirmed' as const,
      })),
      {
        matchId: upcoming.id,
        playerId: insertedPlayers[10].id,
        status: 'doubtful' as const,
      },
      {
        matchId: upcoming.id,
        playerId: insertedPlayers[11].id,
        status: 'declined' as const,
      },
    ];

    await db.insert(matchAttendance).values(attendances);
    console.log(`✅ Próxima convocatoria Futsal creada para ${nextFriday.toISOString()}.`);
    console.log('🎉 Seed Futsal completado con éxito!');
  } catch (error) {
    console.error('❌ Error sembrando la base de datos:', error);
  } finally {
    await client.end();
  }
}

seed();
