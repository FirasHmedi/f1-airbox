// F1 Driverle Game Service - ALL F1 drivers from 2000 onwards

import { get, ref, set } from 'firebase/database';
import { database } from '../config/firebase';
import { incrementTotalGamePlays } from '../utils/storage';
import { getUserId } from './userIdService';

export interface F1Driver {
  name: string;
  team: string; // Last/most notable team they raced for
  nationality: string;
  flag: string;
  birthYear: number;
  debutYear: number;
}

export type DriverleDifficulty = 'easy' | 'hard';

// Comprehensive list of ALL F1 drivers who raced from 2000 onwards
export const F1_DRIVERS: F1Driver[] = [
  // === 2000 Season ===
  {
    name: 'Michael Schumacher',
    team: 'Ferrari',
    nationality: 'German',
    flag: '🇩🇪',
    birthYear: 1969,
    debutYear: 1991,
  },
  {
    name: 'Mika Hakkinen',
    team: 'McLaren',
    nationality: 'Finnish',
    flag: '🇫🇮',
    birthYear: 1968,
    debutYear: 1991,
  },
  {
    name: 'David Coulthard',
    team: 'Red Bull',
    nationality: 'British',
    flag: '🇬🇧',
    birthYear: 1971,
    debutYear: 1994,
  },
  {
    name: 'Rubens Barrichello',
    team: 'Ferrari',
    nationality: 'Brazilian',
    flag: '🇧🇷',
    birthYear: 1972,
    debutYear: 1993,
  },
  {
    name: 'Ralf Schumacher',
    team: 'Williams',
    nationality: 'German',
    flag: '🇩🇪',
    birthYear: 1975,
    debutYear: 1997,
  },
  {
    name: 'Giancarlo Fisichella',
    team: 'Renault',
    nationality: 'Italian',
    flag: '🇮🇹',
    birthYear: 1973,
    debutYear: 1996,
  },
  {
    name: 'Jacques Villeneuve',
    team: 'Williams',
    nationality: 'Canadian',
    flag: '🇨🇦',
    birthYear: 1971,
    debutYear: 1996,
  },
  {
    name: 'Jenson Button',
    team: 'McLaren',
    nationality: 'British',
    flag: '🇬🇧',
    birthYear: 1980,
    debutYear: 2000,
  },
  {
    name: 'Eddie Irvine',
    team: 'Ferrari',
    nationality: 'British',
    flag: '🇬🇧',
    birthYear: 1965,
    debutYear: 1993,
  },
  {
    name: 'Heinz-Harald Frentzen',
    team: 'Williams',
    nationality: 'German',
    flag: '🇩🇪',
    birthYear: 1967,
    debutYear: 1994,
  },
  {
    name: 'Mika Salo',
    team: 'Sauber',
    nationality: 'Finnish',
    flag: '🇫🇮',
    birthYear: 1966,
    debutYear: 1994,
  },
  {
    name: 'Johnny Herbert',
    team: 'Jaguar',
    nationality: 'British',
    flag: '🇬🇧',
    birthYear: 1964,
    debutYear: 1989,
  },
  {
    name: 'Jarno Trulli',
    team: 'Toyota',
    nationality: 'Italian',
    flag: '🇮🇹',
    birthYear: 1974,
    debutYear: 1997,
  },
  {
    name: 'Olivier Panis',
    team: 'Toyota',
    nationality: 'French',
    flag: '🇫🇷',
    birthYear: 1966,
    debutYear: 1994,
  },
  {
    name: 'Ricardo Zonta',
    team: 'BAR',
    nationality: 'Brazilian',
    flag: '🇧🇷',
    birthYear: 1976,
    debutYear: 1999,
  },
  {
    name: 'Alexander Wurz',
    team: 'Benetton',
    nationality: 'Austrian',
    flag: '🇦🇹',
    birthYear: 1974,
    debutYear: 1997,
  },
  {
    name: 'Marc Gene',
    team: 'Minardi',
    nationality: 'Spanish',
    flag: '🇪🇸',
    birthYear: 1974,
    debutYear: 1999,
  },
  {
    name: 'Jos Verstappen',
    team: 'Arrows',
    nationality: 'Dutch',
    flag: '🇳🇱',
    birthYear: 1972,
    debutYear: 1994,
  },
  {
    name: 'Pedro Diniz',
    team: 'Sauber',
    nationality: 'Brazilian',
    flag: '🇧🇷',
    birthYear: 1970,
    debutYear: 1995,
  },
  {
    name: 'Jean Alesi',
    team: 'Prost',
    nationality: 'French',
    flag: '🇫🇷',
    birthYear: 1964,
    debutYear: 1989,
  },
  {
    name: 'Pedro de la Rosa',
    team: 'Arrows',
    nationality: 'Spanish',
    flag: '🇪🇸',
    birthYear: 1971,
    debutYear: 1999,
  },
  {
    name: 'Nick Heidfeld',
    team: 'Sauber',
    nationality: 'German',
    flag: '🇩🇪',
    birthYear: 1977,
    debutYear: 2000,
  },
  {
    name: 'Luciano Burti',
    team: 'Jaguar',
    nationality: 'Brazilian',
    flag: '🇧🇷',
    birthYear: 1975,
    debutYear: 2000,
  },
  {
    name: 'Gaston Mazzacane',
    team: 'Minardi',
    nationality: 'Argentine',
    flag: '🇦🇷',
    birthYear: 1975,
    debutYear: 2000,
  },

  // === 2001 Season Additions ===
  {
    name: 'Juan Pablo Montoya',
    team: 'Williams',
    nationality: 'Colombian',
    flag: '🇨🇴',
    birthYear: 1975,
    debutYear: 2001,
  },
  {
    name: 'Kimi Raikkonen',
    team: 'Ferrari',
    nationality: 'Finnish',
    flag: '🇫🇮',
    birthYear: 1979,
    debutYear: 2001,
  },
  {
    name: 'Fernando Alonso',
    team: 'Renault',
    nationality: 'Spanish',
    flag: '🇪🇸',
    birthYear: 1981,
    debutYear: 2001,
  },
  {
    name: 'Enrique Bernoldi',
    team: 'Arrows',
    nationality: 'Brazilian',
    flag: '🇧🇷',
    birthYear: 1978,
    debutYear: 2001,
  },
  {
    name: 'Tomas Enge',
    team: 'Prost',
    nationality: 'Czech',
    flag: '🇨🇿',
    birthYear: 1976,
    debutYear: 2001,
  },
  {
    name: 'Alex Yoong',
    team: 'Minardi',
    nationality: 'Malaysian',
    flag: '🇲🇾',
    birthYear: 1976,
    debutYear: 2001,
  },
  {
    name: 'Tarso Marques',
    team: 'Minardi',
    nationality: 'Brazilian',
    flag: '🇧🇷',
    birthYear: 1976,
    debutYear: 1996,
  },

  // === 2002 Season Additions ===
  {
    name: 'Felipe Massa',
    team: 'Ferrari',
    nationality: 'Brazilian',
    flag: '🇧🇷',
    birthYear: 1981,
    debutYear: 2002,
  },
  {
    name: 'Mark Webber',
    team: 'Red Bull',
    nationality: 'Australian',
    flag: '🇦🇺',
    birthYear: 1976,
    debutYear: 2002,
  },
  {
    name: 'Takuma Sato',
    team: 'Honda',
    nationality: 'Japanese',
    flag: '🇯🇵',
    birthYear: 1977,
    debutYear: 2002,
  },
  {
    name: 'Allan McNish',
    team: 'Toyota',
    nationality: 'British',
    flag: '🇬🇧',
    birthYear: 1969,
    debutYear: 2002,
  },
  {
    name: 'Anthony Davidson',
    team: 'Minardi',
    nationality: 'British',
    flag: '🇬🇧',
    birthYear: 1979,
    debutYear: 2002,
  },

  // === 2003 Season Additions ===
  {
    name: 'Cristiano da Matta',
    team: 'Toyota',
    nationality: 'Brazilian',
    flag: '🇧🇷',
    birthYear: 1973,
    debutYear: 2003,
  },
  {
    name: 'Ralph Firman',
    team: 'Jordan',
    nationality: 'British',
    flag: '🇬🇧',
    birthYear: 1975,
    debutYear: 2003,
  },
  {
    name: 'Justin Wilson',
    team: 'Minardi',
    nationality: 'British',
    flag: '🇬🇧',
    birthYear: 1978,
    debutYear: 2003,
  },
  {
    name: 'Zsolt Baumgartner',
    team: 'Minardi',
    nationality: 'Hungarian',
    flag: '🇭🇺',
    birthYear: 1981,
    debutYear: 2003,
  },

  // === 2004 Season Additions ===
  {
    name: 'Cristian Klien',
    team: 'Red Bull',
    nationality: 'Austrian',
    flag: '🇦🇹',
    birthYear: 1983,
    debutYear: 2004,
  },
  {
    name: 'Giorgio Pantano',
    team: 'Jordan',
    nationality: 'Italian',
    flag: '🇮🇹',
    birthYear: 1979,
    debutYear: 2004,
  },
  {
    name: 'Timo Glock',
    team: 'Toyota',
    nationality: 'German',
    flag: '🇩🇪',
    birthYear: 1982,
    debutYear: 2004,
  },
  {
    name: 'Gianmaria Bruni',
    team: 'Minardi',
    nationality: 'Italian',
    flag: '🇮🇹',
    birthYear: 1981,
    debutYear: 2004,
  },

  // === 2005 Season Additions ===
  {
    name: 'Narain Karthikeyan',
    team: 'Jordan',
    nationality: 'Indian',
    flag: '🇮🇳',
    birthYear: 1977,
    debutYear: 2005,
  },
  {
    name: 'Tiago Monteiro',
    team: 'Jordan',
    nationality: 'Portuguese',
    flag: '🇵🇹',
    birthYear: 1976,
    debutYear: 2005,
  },
  {
    name: 'Vitantonio Liuzzi',
    team: 'Toro Rosso',
    nationality: 'Italian',
    flag: '🇮🇹',
    birthYear: 1981,
    debutYear: 2005,
  },
  {
    name: 'Patrick Friesacher',
    team: 'Minardi',
    nationality: 'Austrian',
    flag: '🇦🇹',
    birthYear: 1980,
    debutYear: 2005,
  },
  {
    name: 'Robert Doornbos',
    team: 'Minardi',
    nationality: 'Dutch',
    flag: '🇳🇱',
    birthYear: 1981,
    debutYear: 2005,
  },
  {
    name: 'Christijan Albers',
    team: 'Minardi',
    nationality: 'Dutch',
    flag: '🇳🇱',
    birthYear: 1979,
    debutYear: 2005,
  },

  // === 2006 Season Additions ===
  {
    name: 'Nico Rosberg',
    team: 'Mercedes',
    nationality: 'German',
    flag: '🇩🇪',
    birthYear: 1985,
    debutYear: 2006,
  },
  {
    name: 'Robert Kubica',
    team: 'BMW Sauber',
    nationality: 'Polish',
    flag: '🇵🇱',
    birthYear: 1984,
    debutYear: 2006,
  },
  {
    name: 'Scott Speed',
    team: 'Toro Rosso',
    nationality: 'American',
    flag: '🇺🇸',
    birthYear: 1983,
    debutYear: 2006,
  },
  {
    name: 'Yuji Ide',
    team: 'Super Aguri',
    nationality: 'Japanese',
    flag: '🇯🇵',
    birthYear: 1975,
    debutYear: 2006,
  },
  {
    name: 'Franck Montagny',
    team: 'Super Aguri',
    nationality: 'French',
    flag: '🇫🇷',
    birthYear: 1978,
    debutYear: 2006,
  },
  {
    name: 'Sakon Yamamoto',
    team: 'Super Aguri',
    nationality: 'Japanese',
    flag: '🇯🇵',
    birthYear: 1982,
    debutYear: 2006,
  },

  // === 2007 Season Additions ===
  {
    name: 'Lewis Hamilton',
    team: 'Mercedes',
    nationality: 'British',
    flag: '🇬🇧',
    birthYear: 1985,
    debutYear: 2007,
  },
  {
    name: 'Heikki Kovalainen',
    team: 'McLaren',
    nationality: 'Finnish',
    flag: '🇫🇮',
    birthYear: 1981,
    debutYear: 2007,
  },
  {
    name: 'Sebastian Vettel',
    team: 'Red Bull',
    nationality: 'German',
    flag: '🇩🇪',
    birthYear: 1987,
    debutYear: 2007,
  },
  {
    name: 'Adrian Sutil',
    team: 'Force India',
    nationality: 'German',
    flag: '🇩🇪',
    birthYear: 1983,
    debutYear: 2007,
  },
  {
    name: 'Kazuki Nakajima',
    team: 'Williams',
    nationality: 'Japanese',
    flag: '🇯🇵',
    birthYear: 1985,
    debutYear: 2007,
  },
  {
    name: 'Sebastian Bourdais',
    team: 'Toro Rosso',
    nationality: 'French',
    flag: '🇫🇷',
    birthYear: 1979,
    debutYear: 2008,
  },

  // === 2008 Season Additions ===
  {
    name: 'Nelson Piquet Jr',
    team: 'Renault',
    nationality: 'Brazilian',
    flag: '🇧🇷',
    birthYear: 1985,
    debutYear: 2008,
  },

  // === 2009 Season Additions ===
  {
    name: 'Sebastien Buemi',
    team: 'Toro Rosso',
    nationality: 'Swiss',
    flag: '🇨🇭',
    birthYear: 1988,
    debutYear: 2009,
  },
  {
    name: 'Kamui Kobayashi',
    team: 'Sauber',
    nationality: 'Japanese',
    flag: '🇯🇵',
    birthYear: 1986,
    debutYear: 2009,
  },
  {
    name: 'Romain Grosjean',
    team: 'Haas',
    nationality: 'French',
    flag: '🇫🇷',
    birthYear: 1986,
    debutYear: 2009,
  },
  {
    name: 'Jaime Alguersuari',
    team: 'Toro Rosso',
    nationality: 'Spanish',
    flag: '🇪🇸',
    birthYear: 1990,
    debutYear: 2009,
  },
  {
    name: 'Luca Badoer',
    team: 'Ferrari',
    nationality: 'Italian',
    flag: '🇮🇹',
    birthYear: 1971,
    debutYear: 1993,
  },

  // === 2010 Season Additions ===
  {
    name: 'Nico Hulkenberg',
    team: 'Renault',
    nationality: 'German',
    flag: '🇩🇪',
    birthYear: 1987,
    debutYear: 2010,
  },
  {
    name: 'Vitaly Petrov',
    team: 'Renault',
    nationality: 'Russian',
    flag: '🇷🇺',
    birthYear: 1984,
    debutYear: 2010,
  },
  {
    name: 'Pedro de la Rosa',
    team: 'Sauber',
    nationality: 'Spanish',
    flag: '🇪🇸',
    birthYear: 1971,
    debutYear: 1999,
  },
  {
    name: 'Bruno Senna',
    team: 'Williams',
    nationality: 'Brazilian',
    flag: '🇧🇷',
    birthYear: 1983,
    debutYear: 2010,
  },
  {
    name: 'Karun Chandhok',
    team: 'HRT',
    nationality: 'Indian',
    flag: '🇮🇳',
    birthYear: 1984,
    debutYear: 2010,
  },
  {
    name: 'Lucas di Grassi',
    team: 'Virgin',
    nationality: 'Brazilian',
    flag: '🇧🇷',
    birthYear: 1984,
    debutYear: 2010,
  },
  {
    name: 'Timo Glock',
    team: 'Virgin',
    nationality: 'German',
    flag: '🇩🇪',
    birthYear: 1982,
    debutYear: 2004,
  },
  {
    name: 'Sakon Yamamoto',
    team: 'HRT',
    nationality: 'Japanese',
    flag: '🇯🇵',
    birthYear: 1982,
    debutYear: 2006,
  },
  {
    name: 'Christian Klien',
    team: 'HRT',
    nationality: 'Austrian',
    flag: '🇦🇹',
    birthYear: 1983,
    debutYear: 2004,
  },
  {
    name: 'Bruno Senna',
    team: 'HRT',
    nationality: 'Brazilian',
    flag: '🇧🇷',
    birthYear: 1983,
    debutYear: 2010,
  },

  // === 2011 Season Additions ===
  {
    name: 'Sergio Perez',
    team: 'Red Bull',
    nationality: 'Mexican',
    flag: '🇲🇽',
    birthYear: 1990,
    debutYear: 2011,
  },
  {
    name: 'Paul di Resta',
    team: 'Force India',
    nationality: 'British',
    flag: '🇬🇧',
    birthYear: 1986,
    debutYear: 2011,
  },
  {
    name: 'Pastor Maldonado',
    team: 'Williams',
    nationality: 'Venezuelan',
    flag: '🇻🇪',
    birthYear: 1985,
    debutYear: 2011,
  },
  {
    name: "Jerome D'Ambrosio",
    team: 'Virgin',
    nationality: 'Belgian',
    flag: '🇧🇪',
    birthYear: 1985,
    debutYear: 2011,
  },
  {
    name: 'Daniel Ricciardo',
    team: 'Red Bull',
    nationality: 'Australian',
    flag: '🇦🇺',
    birthYear: 1989,
    debutYear: 2011,
  },
  {
    name: 'Narain Karthikeyan',
    team: 'HRT',
    nationality: 'Indian',
    flag: '🇮🇳',
    birthYear: 1977,
    debutYear: 2005,
  },
  {
    name: 'Vitantonio Liuzzi',
    team: 'HRT',
    nationality: 'Italian',
    flag: '🇮🇹',
    birthYear: 1981,
    debutYear: 2005,
  },

  // === 2012 Season Additions ===
  {
    name: 'Jean-Eric Vergne',
    team: 'Toro Rosso',
    nationality: 'French',
    flag: '🇫🇷',
    birthYear: 1990,
    debutYear: 2012,
  },
  {
    name: 'Charles Pic',
    team: 'Marussia',
    nationality: 'French',
    flag: '🇫🇷',
    birthYear: 1990,
    debutYear: 2012,
  },
  {
    name: 'Timo Glock',
    team: 'Marussia',
    nationality: 'German',
    flag: '🇩🇪',
    birthYear: 1982,
    debutYear: 2004,
  },
  {
    name: 'Heikki Kovalainen',
    team: 'Caterham',
    nationality: 'Finnish',
    flag: '🇫🇮',
    birthYear: 1981,
    debutYear: 2007,
  },
  {
    name: 'Pedro de la Rosa',
    team: 'HRT',
    nationality: 'Spanish',
    flag: '🇪🇸',
    birthYear: 1971,
    debutYear: 1999,
  },

  // === 2013 Season Additions ===
  {
    name: 'Valtteri Bottas',
    team: 'Mercedes',
    nationality: 'Finnish',
    flag: '🇫🇮',
    birthYear: 1989,
    debutYear: 2013,
  },
  {
    name: 'Esteban Gutierrez',
    team: 'Sauber',
    nationality: 'Mexican',
    flag: '🇲🇽',
    birthYear: 1991,
    debutYear: 2013,
  },
  {
    name: 'Jules Bianchi',
    team: 'Marussia',
    nationality: 'French',
    flag: '🇫🇷',
    birthYear: 1989,
    debutYear: 2013,
  },
  {
    name: 'Giedo van der Garde',
    team: 'Caterham',
    nationality: 'Dutch',
    flag: '🇳🇱',
    birthYear: 1985,
    debutYear: 2013,
  },
  {
    name: 'Max Chilton',
    team: 'Marussia',
    nationality: 'British',
    flag: '🇬🇧',
    birthYear: 1991,
    debutYear: 2013,
  },

  // === 2014 Season Additions ===
  {
    name: 'Kevin Magnussen',
    team: 'Haas',
    nationality: 'Danish',
    flag: '🇩🇰',
    birthYear: 1992,
    debutYear: 2014,
  },
  {
    name: 'Daniil Kvyat',
    team: 'Toro Rosso',
    nationality: 'Russian',
    flag: '🇷🇺',
    birthYear: 1994,
    debutYear: 2014,
  },
  {
    name: 'Marcus Ericsson',
    team: 'Sauber',
    nationality: 'Swedish',
    flag: '🇸🇪',
    birthYear: 1990,
    debutYear: 2014,
  },
  {
    name: 'Andre Lotterer',
    team: 'Caterham',
    nationality: 'German',
    flag: '🇩🇪',
    birthYear: 1981,
    debutYear: 2014,
  },
  {
    name: 'Will Stevens',
    team: 'Manor',
    nationality: 'British',
    flag: '🇬🇧',
    birthYear: 1991,
    debutYear: 2014,
  },

  // === 2015 Season Additions ===
  {
    name: 'Max Verstappen',
    team: 'Red Bull',
    nationality: 'Dutch',
    flag: '🇳🇱',
    birthYear: 1997,
    debutYear: 2015,
  },
  {
    name: 'Carlos Sainz',
    team: 'Ferrari',
    nationality: 'Spanish',
    flag: '🇪🇸',
    birthYear: 1994,
    debutYear: 2015,
  },
  {
    name: 'Roberto Merhi',
    team: 'Manor',
    nationality: 'Spanish',
    flag: '🇪🇸',
    birthYear: 1991,
    debutYear: 2015,
  },
  {
    name: 'Alexander Rossi',
    team: 'Manor',
    nationality: 'American',
    flag: '🇺🇸',
    birthYear: 1991,
    debutYear: 2015,
  },

  // === 2016 Season Additions ===
  {
    name: 'Stoffel Vandoorne',
    team: 'McLaren',
    nationality: 'Belgian',
    flag: '🇧🇪',
    birthYear: 1992,
    debutYear: 2016,
  },
  {
    name: 'Esteban Ocon',
    team: 'Alpine',
    nationality: 'French',
    flag: '🇫🇷',
    birthYear: 1996,
    debutYear: 2016,
  },
  {
    name: 'Pascal Wehrlein',
    team: 'Sauber',
    nationality: 'German',
    flag: '🇩🇪',
    birthYear: 1994,
    debutYear: 2016,
  },
  {
    name: 'Rio Haryanto',
    team: 'Manor',
    nationality: 'Indonesian',
    flag: '🇮🇩',
    birthYear: 1993,
    debutYear: 2016,
  },
  {
    name: 'Jolyon Palmer',
    team: 'Renault',
    nationality: 'British',
    flag: '🇬🇧',
    birthYear: 1991,
    debutYear: 2016,
  },

  // === 2017 Season Additions ===
  {
    name: 'Lance Stroll',
    team: 'Aston Martin',
    nationality: 'Canadian',
    flag: '🇨🇦',
    birthYear: 1998,
    debutYear: 2017,
  },
  {
    name: 'Pierre Gasly',
    team: 'Alpine',
    nationality: 'French',
    flag: '🇫🇷',
    birthYear: 1996,
    debutYear: 2017,
  },
  {
    name: 'Antonio Giovinazzi',
    team: 'Alfa Romeo',
    nationality: 'Italian',
    flag: '🇮🇹',
    birthYear: 1993,
    debutYear: 2017,
  },
  {
    name: 'Brendon Hartley',
    team: 'Toro Rosso',
    nationality: 'New Zealander',
    flag: '🇳🇿',
    birthYear: 1989,
    debutYear: 2017,
  },
  {
    name: 'Jenson Button',
    team: 'McLaren',
    nationality: 'British',
    flag: '🇬🇧',
    birthYear: 1980,
    debutYear: 2000,
  },
  {
    name: 'Paul di Resta',
    team: 'Williams',
    nationality: 'British',
    flag: '🇬🇧',
    birthYear: 1986,
    debutYear: 2011,
  },

  // === 2018 Season Additions ===
  {
    name: 'Charles Leclerc',
    team: 'Ferrari',
    nationality: 'Monegasque',
    flag: '🇲🇨',
    birthYear: 1997,
    debutYear: 2018,
  },
  {
    name: 'Sergey Sirotkin',
    team: 'Williams',
    nationality: 'Russian',
    flag: '🇷🇺',
    birthYear: 1995,
    debutYear: 2018,
  },

  // === 2019 Season Additions ===
  {
    name: 'Lando Norris',
    team: 'McLaren',
    nationality: 'British',
    flag: '🇬🇧',
    birthYear: 1999,
    debutYear: 2019,
  },
  {
    name: 'Alexander Albon',
    team: 'Williams',
    nationality: 'Thai',
    flag: '🇹🇭',
    birthYear: 1996,
    debutYear: 2019,
  },
  {
    name: 'George Russell',
    team: 'Mercedes',
    nationality: 'British',
    flag: '🇬🇧',
    birthYear: 1998,
    debutYear: 2019,
  },
  {
    name: 'Antonio Giovinazzi',
    team: 'Alfa Romeo',
    nationality: 'Italian',
    flag: '🇮🇹',
    birthYear: 1993,
    debutYear: 2017,
  },

  // === 2020 Season Additions ===
  {
    name: 'Nicholas Latifi',
    team: 'Williams',
    nationality: 'Canadian',
    flag: '🇨🇦',
    birthYear: 1995,
    debutYear: 2020,
  },
  {
    name: 'Jack Aitken',
    team: 'Williams',
    nationality: 'British',
    flag: '🇬🇧',
    birthYear: 1995,
    debutYear: 2020,
  },
  {
    name: 'Pietro Fittipaldi',
    team: 'Haas',
    nationality: 'Brazilian',
    flag: '🇧🇷',
    birthYear: 1996,
    debutYear: 2020,
  },
  {
    name: 'Nico Hulkenberg',
    team: 'Racing Point',
    nationality: 'German',
    flag: '🇩🇪',
    birthYear: 1987,
    debutYear: 2010,
  },

  // === 2021 Season Additions ===
  {
    name: 'Mick Schumacher',
    team: 'Haas',
    nationality: 'German',
    flag: '🇩🇪',
    birthYear: 1999,
    debutYear: 2021,
  },
  {
    name: 'Yuki Tsunoda',
    team: 'AlphaTauri',
    nationality: 'Japanese',
    flag: '🇯🇵',
    birthYear: 2000,
    debutYear: 2021,
  },
  {
    name: 'Nikita Mazepin',
    team: 'Haas',
    nationality: 'Russian',
    flag: '🇷🇺',
    birthYear: 1999,
    debutYear: 2021,
  },

  // === 2022 Season Additions ===
  {
    name: 'Zhou Guanyu',
    team: 'Alfa Romeo',
    nationality: 'Chinese',
    flag: '🇨🇳',
    birthYear: 1999,
    debutYear: 2022,
  },
  {
    name: 'Nyck de Vries',
    team: 'AlphaTauri',
    nationality: 'Dutch',
    flag: '🇳🇱',
    birthYear: 1995,
    debutYear: 2022,
  },

  // === 2023 Season Additions ===
  {
    name: 'Oscar Piastri',
    team: 'McLaren',
    nationality: 'Australian',
    flag: '🇦🇺',
    birthYear: 2001,
    debutYear: 2023,
  },
  {
    name: 'Logan Sargeant',
    team: 'Williams',
    nationality: 'American',
    flag: '🇺🇸',
    birthYear: 2000,
    debutYear: 2023,
  },
  {
    name: 'Liam Lawson',
    team: 'AlphaTauri',
    nationality: 'New Zealander',
    flag: '🇳🇿',
    birthYear: 2002,
    debutYear: 2023,
  },
  {
    name: 'Daniel Ricciardo',
    team: 'AlphaTauri',
    nationality: 'Australian',
    flag: '🇦🇺',
    birthYear: 1989,
    debutYear: 2011,
  },

  // === 2024 Season Additions ===
  {
    name: 'Oliver Bearman',
    team: 'Haas',
    nationality: 'British',
    flag: '🇬🇧',
    birthYear: 2005,
    debutYear: 2024,
  },
  {
    name: 'Franco Colapinto',
    team: 'Williams',
    nationality: 'Argentine',
    flag: '🇦🇷',
    birthYear: 2003,
    debutYear: 2024,
  },
  {
    name: 'Andrea Kimi Antonelli',
    team: 'Mercedes',
    nationality: 'Italian',
    flag: '🇮🇹',
    birthYear: 2006,
    debutYear: 2025,
  },
  {
    name: 'Jack Doohan',
    team: 'Alpine',
    nationality: 'Australian',
    flag: '🇦🇺',
    birthYear: 2003,
    debutYear: 2025,
  },
  {
    name: 'Gabriel Bortoleto',
    team: 'Sauber',
    nationality: 'Brazilian',
    flag: '🇧🇷',
    birthYear: 2004,
    debutYear: 2025,
  },
  {
    name: 'Isack Hadjar',
    team: 'Racing Bulls',
    nationality: 'French',
    flag: '🇫🇷',
    birthYear: 2004,
    debutYear: 2025,
  },
];

// Function to get a random driver for the daily challenge
export const getRandomDriver = (): F1Driver => {
  const randomIndex = Math.floor(Math.random() * F1_DRIVERS.length);
  return F1_DRIVERS[randomIndex];
};

// Champions used for EASY mode in Driverle/Bingo.
// (We keep this lightweight without adding extra fields to the huge dataset.)
const WORLD_CHAMPION_NAMES = new Set<string>([
  'Michael Schumacher',
  'Mika Hakkinen',
  'Fernando Alonso',
  'Kimi Raikkonen',
  'Lewis Hamilton',
  'Jenson Button',
  'Sebastian Vettel',
  'Nico Rosberg',
  'Max Verstappen',
  'Jacques Villeneuve',
]);

export const isWorldChampion = (driver: F1Driver): boolean =>
  WORLD_CHAMPION_NAMES.has(driver.name);

export const getDriversByDifficulty = (
  difficulty: DriverleDifficulty
): F1Driver[] =>
  difficulty === 'easy'
    ? F1_DRIVERS.filter(isWorldChampion)
    : F1_DRIVERS.filter(d => !isWorldChampion(d));

export const getRandomDriverByDifficulty = (
  difficulty: DriverleDifficulty
): F1Driver => {
  const pool = getDriversByDifficulty(difficulty);
  const randomIndex = Math.floor(Math.random() * pool.length);
  return pool[randomIndex];
};

// Function to get a driver's current age
export const getDriverAge = (driver: F1Driver): number => {
  const currentYear = new Date().getFullYear();
  return currentYear - driver.birthYear;
};

// Function to compare two drivers and return hints
export interface ComparisonResult {
  teamMatch: 'exact' | 'none';
  nationalityMatch: 'exact' | 'none';
  ageComparison: 'exact' | 'higher' | 'lower';
  debutComparison: 'exact' | 'earlier' | 'later';
}

export const compareDrivers = (
  guess: F1Driver,
  target: F1Driver
): ComparisonResult => {
  const guessAge = getDriverAge(guess);
  const targetAge = getDriverAge(target);

  return {
    teamMatch: guess.team === target.team ? 'exact' : 'none',
    nationalityMatch:
      guess.nationality === target.nationality ? 'exact' : 'none',
    ageComparison:
      guessAge === targetAge
        ? 'exact'
        : guessAge < targetAge
        ? 'higher'
        : 'lower',
    debutComparison:
      guess.debutYear === target.debutYear
        ? 'exact'
        : guess.debutYear > target.debutYear
        ? 'earlier'
        : 'later',
  };
};

// Function to search drivers by name
export const searchDrivers = (query: string): F1Driver[] => {
  const lowerQuery = query.toLowerCase();
  return F1_DRIVERS.filter(driver =>
    driver.name.toLowerCase().includes(lowerQuery)
  ).slice(0, 10); // Limit to 10 results
};

const USERS_PATH = 'games/driverle/users';
const GAMES_ANALYTICS_PATH = 'games-analytics/driverle/users';

/**
 * Save a driverle attempt to the user's history
 * @param guesses The number of guesses used
 * @param won Whether the player won
 * @param started Whether the game was actually started (user interacted)
 * @returns True if the attempt was saved successfully
 */
export const saveDriverleAttempt = async (
  guesses: number,
  won: boolean,
  started: boolean = false
): Promise<boolean> => {
  try {
    console.log(
      `🤔 Saving driverle attempt: ${guesses} guesses, won: ${won}, started: ${started}`
    );

    const userId = await getUserId();

    // Use new path if started=true, otherwise use old path
    const userAttemptsRef = ref(database, `${USERS_PATH}/${userId}`);

    // Get existing attempts
    const snapshot = await get(userAttemptsRef);
    let attempts = [];

    if (snapshot.exists()) {
      attempts = snapshot.val() || [];
    }

    // Add new attempt to array
    const newAttempt: any = {
      guesses: guesses,
      won: won,
      timestamp: Date.now(),
    };

    // Only include started field if it's true
    if (started) {
      newAttempt.started = true;
    }

    attempts.push(newAttempt);

    // Save updated array
    await set(userAttemptsRef, attempts);

    // Increment total game plays only at end of game (not at start)
    if (!started) {
      incrementTotalGamePlays().catch(() => {
        // Silently handle errors
      });
    }

    console.log(
      `✅ Driverle attempt saved for user ${userId}: ${guesses} guesses, won: ${won} (attempt #${attempts.length})`
    );
    return true;
  } catch (error) {
    console.error('❌ Failed to save driverle attempt:', error);
    return false;
  }
};
