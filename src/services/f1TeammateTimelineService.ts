// F1 Teammate Timeline Game - Match drivers who were teammates

import { get, ref, set } from 'firebase/database';
import { database } from '../config/firebase';
import { incrementTotalGamePlays } from '../utils/storage';
import { getUserId } from './userIdService';

export interface TeammateRelationship {
  driver1: string;
  driver2: string;
  team: string;
  years: string; // e.g., "2013-2016"
  startYear: number;
  endYear: number;
}

export const TEAMMATE_RELATIONSHIPS: TeammateRelationship[] = [
  // Mercedes teammates
  {
    driver1: 'Lewis Hamilton',
    driver2: 'Nico Rosberg',
    team: 'Mercedes',
    years: '2013-2016',
    startYear: 2013,
    endYear: 2016,
  },
  {
    driver1: 'Lewis Hamilton',
    driver2: 'Valtteri Bottas',
    team: 'Mercedes',
    years: '2017-2021',
    startYear: 2017,
    endYear: 2021,
  },
  {
    driver1: 'Lewis Hamilton',
    driver2: 'George Russell',
    team: 'Mercedes',
    years: '2022-2024',
    startYear: 2022,
    endYear: 2024,
  },
  {
    driver1: 'George Russell',
    driver2: 'Valtteri Bottas',
    team: 'Williams',
    years: '2021',
    startYear: 2021,
    endYear: 2021,
  },
  {
    driver1: 'Michael Schumacher',
    driver2: 'Nico Rosberg',
    team: 'Mercedes',
    years: '2010-2012',
    startYear: 2010,
    endYear: 2012,
  },

  // Ferrari teammates
  {
    driver1: 'Michael Schumacher',
    driver2: 'Rubens Barrichello',
    team: 'Ferrari',
    years: '2000-2005',
    startYear: 2000,
    endYear: 2005,
  },
  {
    driver1: 'Kimi Raikkonen',
    driver2: 'Felipe Massa',
    team: 'Ferrari',
    years: '2007-2009',
    startYear: 2007,
    endYear: 2009,
  },
  {
    driver1: 'Fernando Alonso',
    driver2: 'Felipe Massa',
    team: 'Ferrari',
    years: '2010-2013',
    startYear: 2010,
    endYear: 2013,
  },
  {
    driver1: 'Fernando Alonso',
    driver2: 'Kimi Raikkonen',
    team: 'Ferrari',
    years: '2014',
    startYear: 2014,
    endYear: 2014,
  },
  {
    driver1: 'Sebastian Vettel',
    driver2: 'Kimi Raikkonen',
    team: 'Ferrari',
    years: '2015-2018',
    startYear: 2015,
    endYear: 2018,
  },
  {
    driver1: 'Sebastian Vettel',
    driver2: 'Charles Leclerc',
    team: 'Ferrari',
    years: '2019-2020',
    startYear: 2019,
    endYear: 2020,
  },
  {
    driver1: 'Charles Leclerc',
    driver2: 'Carlos Sainz',
    team: 'Ferrari',
    years: '2021-2024',
    startYear: 2021,
    endYear: 2024,
  },
  {
    driver1: 'Charles Leclerc',
    driver2: 'Lewis Hamilton',
    team: 'Ferrari',
    years: '2025',
    startYear: 2025,
    endYear: 2025,
  },

  // Red Bull teammates
  {
    driver1: 'David Coulthard',
    driver2: 'Mark Webber',
    team: 'Red Bull',
    years: '2007-2008',
    startYear: 2007,
    endYear: 2008,
  },
  {
    driver1: 'Mark Webber',
    driver2: 'Sebastian Vettel',
    team: 'Red Bull',
    years: '2009-2013',
    startYear: 2009,
    endYear: 2013,
  },
  {
    driver1: 'Sebastian Vettel',
    driver2: 'Daniel Ricciardo',
    team: 'Red Bull',
    years: '2014-2018',
    startYear: 2014,
    endYear: 2018,
  },
  {
    driver1: 'Daniel Ricciardo',
    driver2: 'Max Verstappen',
    team: 'Red Bull',
    years: '2016-2018',
    startYear: 2016,
    endYear: 2018,
  },
  {
    driver1: 'Max Verstappen',
    driver2: 'Pierre Gasly',
    team: 'Red Bull',
    years: '2019',
    startYear: 2019,
    endYear: 2019,
  },
  {
    driver1: 'Max Verstappen',
    driver2: 'Alexander Albon',
    team: 'Red Bull',
    years: '2019-2020',
    startYear: 2019,
    endYear: 2020,
  },
  {
    driver1: 'Max Verstappen',
    driver2: 'Sergio Perez',
    team: 'Red Bull',
    years: '2021-2024',
    startYear: 2021,
    endYear: 2024,
  },
  {
    driver1: 'Max Verstappen',
    driver2: 'Yuki Tsunoda',
    team: 'Red Bull',
    years: '2025',
    startYear: 2025,
    endYear: 2025,
  },

  // McLaren teammates
  {
    driver1: 'Mika Hakkinen',
    driver2: 'David Coulthard',
    team: 'McLaren',
    years: '1996-2001',
    startYear: 1996,
    endYear: 2001,
  },
  {
    driver1: 'Kimi Raikkonen',
    driver2: 'David Coulthard',
    team: 'McLaren',
    years: '2002-2004',
    startYear: 2002,
    endYear: 2004,
  },
  {
    driver1: 'Kimi Raikkonen',
    driver2: 'Juan Pablo Montoya',
    team: 'McLaren',
    years: '2005-2006',
    startYear: 2005,
    endYear: 2006,
  },
  {
    driver1: 'Fernando Alonso',
    driver2: 'Lewis Hamilton',
    team: 'McLaren',
    years: '2007',
    startYear: 2007,
    endYear: 2007,
  },
  {
    driver1: 'Lewis Hamilton',
    driver2: 'Heikki Kovalainen',
    team: 'McLaren',
    years: '2008-2009',
    startYear: 2008,
    endYear: 2009,
  },
  {
    driver1: 'Lewis Hamilton',
    driver2: 'Jenson Button',
    team: 'McLaren',
    years: '2010-2012',
    startYear: 2010,
    endYear: 2012,
  },
  {
    driver1: 'Jenson Button',
    driver2: 'Sergio Perez',
    team: 'McLaren',
    years: '2013',
    startYear: 2013,
    endYear: 2013,
  },
  {
    driver1: 'Jenson Button',
    driver2: 'Kevin Magnussen',
    team: 'McLaren',
    years: '2014',
    startYear: 2014,
    endYear: 2014,
  },
  {
    driver1: 'Fernando Alonso',
    driver2: 'Jenson Button',
    team: 'McLaren',
    years: '2015-2016',
    startYear: 2015,
    endYear: 2016,
  },
  {
    driver1: 'Fernando Alonso',
    driver2: 'Stoffel Vandoorne',
    team: 'McLaren',
    years: '2017-2018',
    startYear: 2017,
    endYear: 2018,
  },
  {
    driver1: 'Carlos Sainz',
    driver2: 'Lando Norris',
    team: 'McLaren',
    years: '2019-2020',
    startYear: 2019,
    endYear: 2020,
  },
  {
    driver1: 'Lando Norris',
    driver2: 'Daniel Ricciardo',
    team: 'McLaren',
    years: '2021-2022',
    startYear: 2021,
    endYear: 2022,
  },
  {
    driver1: 'Lando Norris',
    driver2: 'Oscar Piastri',
    team: 'McLaren',
    years: '2023-2025',
    startYear: 2023,
    endYear: 2025,
  },

  // Williams teammates
  {
    driver1: 'Ralf Schumacher',
    driver2: 'Juan Pablo Montoya',
    team: 'Williams',
    years: '2001-2004',
    startYear: 2001,
    endYear: 2004,
  },
  {
    driver1: 'Nico Rosberg',
    driver2: 'Kazuki Nakajima',
    team: 'Williams',
    years: '2008-2009',
    startYear: 2008,
    endYear: 2009,
  },
  {
    driver1: 'Nico Rosberg',
    driver2: 'Nico Hulkenberg',
    team: 'Williams',
    years: '2010',
    startYear: 2010,
    endYear: 2010,
  },
  {
    driver1: 'Pastor Maldonado',
    driver2: 'Valtteri Bottas',
    team: 'Williams',
    years: '2013',
    startYear: 2013,
    endYear: 2013,
  },
  {
    driver1: 'Valtteri Bottas',
    driver2: 'Felipe Massa',
    team: 'Williams',
    years: '2014-2016',
    startYear: 2014,
    endYear: 2016,
  },
  {
    driver1: 'Lance Stroll',
    driver2: 'Felipe Massa',
    team: 'Williams',
    years: '2017',
    startYear: 2017,
    endYear: 2017,
  },
  {
    driver1: 'George Russell',
    driver2: 'Nicholas Latifi',
    team: 'Williams',
    years: '2020-2021',
    startYear: 2020,
    endYear: 2021,
  },
  {
    driver1: 'Alexander Albon',
    driver2: 'Nicholas Latifi',
    team: 'Williams',
    years: '2022',
    startYear: 2022,
    endYear: 2022,
  },
  {
    driver1: 'Alexander Albon',
    driver2: 'Logan Sargeant',
    team: 'Williams',
    years: '2023-2024',
    startYear: 2023,
    endYear: 2024,
  },
  {
    driver1: 'Alexander Albon',
    driver2: 'Carlos Sainz',
    team: 'Williams',
    years: '2025',
    startYear: 2025,
    endYear: 2025,
  },

  // Renault/Alpine teammates
  {
    driver1: 'Fernando Alonso',
    driver2: 'Giancarlo Fisichella',
    team: 'Renault',
    years: '2005-2006',
    startYear: 2005,
    endYear: 2006,
  },
  {
    driver1: 'Daniel Ricciardo',
    driver2: 'Nico Hulkenberg',
    team: 'Renault',
    years: '2019',
    startYear: 2019,
    endYear: 2019,
  },
  {
    driver1: 'Esteban Ocon',
    driver2: 'Daniel Ricciardo',
    team: 'Renault',
    years: '2020',
    startYear: 2020,
    endYear: 2020,
  },
  {
    driver1: 'Esteban Ocon',
    driver2: 'Fernando Alonso',
    team: 'Alpine',
    years: '2021-2022',
    startYear: 2021,
    endYear: 2022,
  },
  {
    driver1: 'Esteban Ocon',
    driver2: 'Pierre Gasly',
    team: 'Alpine',
    years: '2023-2024',
    startYear: 2023,
    endYear: 2024,
  },
  {
    driver1: 'Pierre Gasly',
    driver2: 'Jack Doohan',
    team: 'Alpine',
    years: '2025',
    startYear: 2025,
    endYear: 2025,
  },

  // Toro Rosso/AlphaTauri/Racing Bulls
  {
    driver1: 'Sebastian Vettel',
    driver2: 'Daniel Ricciardo',
    team: 'Toro Rosso',
    years: '2012',
    startYear: 2012,
    endYear: 2012,
  },
  {
    driver1: 'Daniel Ricciardo',
    driver2: 'Jean-Eric Vergne',
    team: 'Toro Rosso',
    years: '2012-2013',
    startYear: 2012,
    endYear: 2013,
  },
  {
    driver1: 'Carlos Sainz',
    driver2: 'Max Verstappen',
    team: 'Toro Rosso',
    years: '2015',
    startYear: 2015,
    endYear: 2015,
  },
  {
    driver1: 'Carlos Sainz',
    driver2: 'Daniil Kvyat',
    team: 'Toro Rosso',
    years: '2016-2017',
    startYear: 2016,
    endYear: 2017,
  },
  {
    driver1: 'Pierre Gasly',
    driver2: 'Brendon Hartley',
    team: 'Toro Rosso',
    years: '2017-2018',
    startYear: 2017,
    endYear: 2018,
  },
  {
    driver1: 'Pierre Gasly',
    driver2: 'Daniil Kvyat',
    team: 'Toro Rosso',
    years: '2019',
    startYear: 2019,
    endYear: 2019,
  },
  {
    driver1: 'Pierre Gasly',
    driver2: 'Yuki Tsunoda',
    team: 'AlphaTauri',
    years: '2021-2022',
    startYear: 2021,
    endYear: 2022,
  },

  // Aston Martin/Force India
  {
    driver1: 'Fernando Alonso',
    driver2: 'Lance Stroll',
    team: 'Aston Martin',
    years: '2023-2025',
    startYear: 2023,
    endYear: 2025,
  },
  {
    driver1: 'Sergio Perez',
    driver2: 'Nico Hulkenberg',
    team: 'Force India',
    years: '2014-2015',
    startYear: 2014,
    endYear: 2015,
  },
  {
    driver1: 'Sergio Perez',
    driver2: 'Esteban Ocon',
    team: 'Force India',
    years: '2017-2018',
    startYear: 2017,
    endYear: 2018,
  },
  {
    driver1: 'Lance Stroll',
    driver2: 'Sergio Perez',
    team: 'Racing Point',
    years: '2019-2020',
    startYear: 2019,
    endYear: 2020,
  },
  {
    driver1: 'Lance Stroll',
    driver2: 'Sebastian Vettel',
    team: 'Aston Martin',
    years: '2021-2022',
    startYear: 2021,
    endYear: 2022,
  },
];

export const getRandomTeammateQuestion = (): TeammateRelationship => {
  const randomIndex = Math.floor(Math.random() * TEAMMATE_RELATIONSHIPS.length);
  return TEAMMATE_RELATIONSHIPS[randomIndex];
};

export const generateYearOptions = (correctYear: number): number[] => {
  const options = [correctYear];
  const usedYears = new Set([correctYear]);

  while (options.length < 4) {
    const offset = Math.floor(Math.random() * 10) - 5; // -5 to +5 years
    const year = correctYear + offset;
    if (year >= 2000 && year <= 2025 && !usedYears.has(year)) {
      options.push(year);
      usedYears.add(year);
    }
  }

  return options.sort(() => 0.5 - Math.random());
};

const USERS_PATH = 'games/teammatetimeline/users';

/**
 * Save a teammate timeline attempt to the user's history
 * @param score The final score (number of correct answers)
 * @returns True if the attempt was saved successfully
 */
export const saveTeammateTimelineAttempt = async (
  score: number
): Promise<boolean> => {
  try {
    console.log(`📅 Saving teammate timeline attempt: score ${score}`);

    const userId = await getUserId();
    const userAttemptsRef = ref(database, `${USERS_PATH}/${userId}`);

    // Get existing attempts
    const snapshot = await get(userAttemptsRef);
    let attempts = [];

    if (snapshot.exists()) {
      attempts = snapshot.val() || [];
    }

    // Add new attempt to array
    const newAttempt = {
      score: score,
      timestamp: Date.now(),
    };

    attempts.push(newAttempt);

    // Save updated array
    await set(userAttemptsRef, attempts);

    // Increment total game plays (fire-and-forget to avoid blocking UI)
    incrementTotalGamePlays().catch(() => {
      // Silently handle errors
    });

    console.log(
      `✅ Teammate timeline attempt saved for user ${userId}: score ${score} (attempt #${attempts.length})`
    );
    return true;
  } catch (error) {
    console.error('❌ Failed to save teammate timeline attempt:', error);
    return false;
  }
};
