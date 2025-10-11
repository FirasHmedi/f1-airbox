/**
 * Script to populate Firebase with F1 news data
 * Run with: node populate-news.js
 */

const { initializeApp } = require('firebase/app');
const { getDatabase, ref, set, push } = require('firebase/database');

// Firebase configuration (same as in your app)
const firebaseConfig = {
  apiKey: 'AIzaSyCqxmDiLQeh9UJSX2c7E9OmpLz_9uOGFS8',
  authDomain: 'widgis.firebaseapp.com',
  databaseURL: 'https://widgis-default-rtdb.europe-west1.firebasedatabase.app/',
  projectId: 'widgis',
  storageBucket: 'widgis.firebasestorage.app',
  messagingSenderId: '924390121565',
  appId: '1:924390121565:android:173522519dd732e36eadb4',
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

// F1 News Data - Updated for October 2025
const f1NewsData = [
  {
    title: 'Verstappen Secures Fifth Consecutive World Championship',
    content:
      'Max Verstappen has clinched his fifth consecutive Formula 1 World Championship with a dominant victory at the Japanese Grand Prix. The Red Bull driver becomes only the second driver in history to achieve five consecutive titles, joining Michael Schumacher in the record books.',
    author: 'F1 News Team',
    publishedAt: '2025-10-11T16:30:00Z',
    category: 'race',
    tags: ['Verstappen', 'Championship', 'Red Bull', 'Japan GP', 'Record'],
  },
  {
    title: 'Hamilton and Leclerc Lead Ferrari to Constructors Championship',
    content:
      "Ferrari has secured the Constructors Championship for the first time since 2008, with Lewis Hamilton and Charles Leclerc delivering exceptional performances throughout the season. The Italian team has finally ended Red Bull's dominance in the team standings.",
    author: 'F1 News Team',
    publishedAt: '2025-10-10T14:15:00Z',
    category: 'team',
    tags: ['Ferrari', 'Constructors', 'Hamilton', 'Leclerc', 'Championship'],
  },
  {
    title: 'Norris Claims First World Championship Runner-Up',
    content:
      'Lando Norris has secured second place in the Drivers Championship, marking his best-ever finish in Formula 1. The McLaren driver has been consistently competitive throughout the season, securing multiple race wins and podium finishes.',
    author: 'F1 News Team',
    publishedAt: '2025-10-09T12:45:00Z',
    category: 'driver',
    tags: ['Norris', 'Championship', 'McLaren', 'Runner-Up', 'Breakthrough'],
  },
  {
    title: '2026 F1 Regulations Show Promise in First Season',
    content:
      'The new 2026 Formula 1 regulations have delivered on their promise of closer racing and more sustainable technology. The smaller, lighter cars with advanced hybrid systems have created more exciting wheel-to-wheel battles throughout the grid.',
    author: 'Technical Reporter',
    publishedAt: '2025-10-08T10:30:00Z',
    category: 'technical',
    tags: ['2026', 'Regulations', 'Success', 'Racing', 'Hybrid'],
  },
  {
    title: 'Piastri Wins Singapore Grand Prix in Dramatic Fashion',
    content:
      'Oscar Piastri claimed his first victory of the season at the Singapore Grand Prix after a dramatic race that saw multiple safety car periods. The McLaren driver held off a charging Max Verstappen in the final laps to secure a memorable win.',
    author: 'F1 News Team',
    publishedAt: '2025-10-07T18:20:00Z',
    category: 'race',
    tags: ['Piastri', 'Singapore', 'McLaren', 'Victory', 'First Win'],
  },
  {
    title: 'Aston Martin Silverstone Factory Officially Opens',
    content:
      "Aston Martin has officially opened their new state-of-the-art factory in Silverstone, featuring the most advanced wind tunnel facilities in Formula 1. The new facility represents a major investment in the team's future competitiveness.",
    author: 'F1 News Team',
    publishedAt: '2025-10-06T15:10:00Z',
    category: 'team',
    tags: ['Aston Martin', 'Factory', 'Silverstone', 'Wind Tunnel', 'Opening'],
  },
  {
    title: 'Russell Takes Pole Position at Japanese Grand Prix',
    content:
      'George Russell secured pole position for the Japanese Grand Prix with a stunning lap in qualifying. The Mercedes driver edged out Max Verstappen by just 0.015 seconds, setting up an exciting race at Suzuka.',
    author: 'F1 News Team',
    publishedAt: '2025-10-05T17:45:00Z',
    category: 'driver',
    tags: ['Russell', 'Pole Position', 'Japan', 'Mercedes', 'Qualifying'],
  },
  {
    title: 'F1 Announces Expanded Sprint Race Calendar for 2026',
    content:
      'Formula 1 has announced an expanded sprint race calendar for the 2026 season, with 12 venues confirmed including new additions like Silverstone, Monaco, and the new Madrid circuit. The sprint format continues to evolve and gain popularity among fans.',
    author: 'F1 News Team',
    publishedAt: '2025-10-04T13:25:00Z',
    category: 'general',
    tags: ['Sprint Race', '2026', 'Calendar', 'Expansion', 'Madrid'],
  },
  {
    title: 'Red Bull Racing Extends Oracle Partnership Through 2030',
    content:
      'Red Bull Racing has extended their partnership with Oracle through 2030, marking one of the longest-running technical partnerships in Formula 1. The collaboration continues to provide cutting-edge data analytics and performance optimization solutions.',
    author: 'F1 News Team',
    publishedAt: '2025-10-03T11:40:00Z',
    category: 'team',
    tags: ['Red Bull', 'Oracle', 'Partnership', '2030', 'Extension'],
  },
  {
    title: 'Pirelli Introduces Revolutionary Tire Technology for 2026',
    content:
      'Pirelli has unveiled revolutionary tire technology for the 2026 season, featuring self-healing compounds and adaptive grip systems. The new tires promise to deliver consistent performance across all weather conditions while reducing environmental impact.',
    author: 'Technical Reporter',
    publishedAt: '2025-10-02T09:15:00Z',
    category: 'technical',
    tags: ['Pirelli', 'Tires', '2026', 'Technology', 'Innovation'],
  },
  {
    title: 'Alpine Confirms Doohan and Bearman for 2026 Season',
    content:
      "Alpine has confirmed their driver lineup for the 2026 season, with Jack Doohan and Ollie Bearman set to race for the French team. The young driver pairing represents Alpine's commitment to developing future Formula 1 talent.",
    author: 'F1 News Team',
    publishedAt: '2025-10-01T16:50:00Z',
    category: 'team',
    tags: ['Alpine', 'Doohan', 'Bearman', '2026', 'Young Drivers'],
  },
  {
    title: 'F1 Implements Advanced AI Safety Systems',
    content:
      'The FIA has implemented advanced AI-powered safety systems for Formula 1, including predictive crash avoidance and real-time track condition monitoring. These systems have already prevented several potential accidents during the season.',
    author: 'Safety Committee',
    publishedAt: '2025-09-30T14:20:00Z',
    category: 'general',
    tags: ['AI', 'Safety', 'FIA', 'Technology', 'Innovation'],
  },
  {
    title: 'Williams Racing Appoints New Team Principal',
    content:
      "Williams Racing has announced the appointment of a new Team Principal to lead the team's resurgence. The new leadership brings extensive experience from championship-winning teams and a clear vision for Williams' future success.",
    author: 'F1 News Team',
    publishedAt: '2025-09-29T12:35:00Z',
    category: 'team',
    tags: ['Williams', 'Team Principal', 'Leadership', 'Resurgence', 'Future'],
  },
  {
    title: 'Leclerc Breaks Suzuka Lap Record in Practice',
    content:
      "Charles Leclerc set a new lap record at Suzuka during free practice, demonstrating the impressive pace of the Ferrari SF-26. The Monegasque driver's time was over two seconds faster than the previous record, showcasing the team's technical progress.",
    author: 'F1 News Team',
    publishedAt: '2025-09-28T15:30:00Z',
    category: 'driver',
    tags: ['Leclerc', 'Suzuka', 'Lap Record', 'Ferrari', 'SF-26'],
  },
  {
    title: 'F1 Achieves Carbon Neutrality Ahead of 2030 Target',
    content:
      'Formula 1 has achieved carbon neutrality ahead of its 2030 target, thanks to comprehensive sustainability initiatives including renewable energy usage, carbon offset programs, and sustainable fuel development. The sport now leads in environmental responsibility.',
    author: 'Sustainability Team',
    publishedAt: '2025-09-27T10:45:00Z',
    category: 'general',
    tags: [
      'Carbon Neutrality',
      'Achievement',
      'Sustainability',
      'Environment',
      '2030',
    ],
  },
  {
    title: 'Haas F1 Team Secures Major Title Sponsor for 2026',
    content:
      'Haas F1 Team has secured a major title sponsor for the 2026 season, bringing significant financial backing to the American team. The partnership will enable Haas to invest heavily in new facilities and personnel to improve their competitive position.',
    author: 'F1 News Team',
    publishedAt: '2025-09-26T14:10:00Z',
    category: 'team',
    tags: ['Haas', 'Title Sponsor', '2026', 'Partnership', 'Investment'],
  },
  {
    title: 'F1 Academy Produces First Female F1 Driver',
    content:
      'The F1 Academy series has produced its first female Formula 1 driver, marking a historic milestone in motorsport. The graduate will join a Formula 1 team for the 2026 season, breaking new ground for diversity in the sport.',
    author: 'F1 News Team',
    publishedAt: '2025-09-25T16:25:00Z',
    category: 'general',
    tags: ['F1 Academy', 'Female Driver', 'Historic', 'Diversity', '2026'],
  },
  {
    title: 'Mercedes Technical Restructure Delivers Results',
    content:
      "Mercedes' major technical restructure has delivered significant results, with the team returning to race-winning form. The new technical direction has addressed previous issues and positioned Mercedes as a serious championship contender once again.",
    author: 'Technical Reporter',
    publishedAt: '2025-09-24T13:40:00Z',
    category: 'technical',
    tags: ['Mercedes', 'Restructure', 'Success', 'Technical', 'Recovery'],
  },
  {
    title: 'Madrid Grand Prix Debuts Successfully',
    content:
      'The inaugural Madrid Grand Prix has been hailed as a major success, with the new circuit delivering exciting racing and excellent fan experience. The event has been confirmed to return to the calendar for 2026 and beyond.',
    author: 'F1 News Team',
    publishedAt: '2025-09-23T11:55:00Z',
    category: 'general',
    tags: ['Madrid', 'Grand Prix', 'Debut', 'Success', 'Circuit'],
  },
  {
    title: 'AlphaTauri Rebrands as Racing Bulls for 2026',
    content:
      'AlphaTauri has officially rebranded as Racing Bulls for the 2026 season, reflecting their renewed commitment to Formula 1. The team will continue to develop young talent while competing at the highest level of motorsport under their new identity.',
    author: 'F1 News Team',
    publishedAt: '2025-09-22T15:15:00Z',
    category: 'team',
    tags: ['Racing Bulls', 'Rebrand', '2026', 'Identity', 'Future'],
  },
];

async function populateNews() {
  console.log('🚀 Starting to populate Firebase with F1 news...\n');

  try {
    const newsRef = ref(database, 'news');

    // Clear existing news first
    console.log('🗑️ Clearing existing news from Firebase...\n');
    await set(newsRef, null);
    console.log('✅ Existing news cleared successfully!\n');

    console.log('📝 Adding new 2025 news articles to Firebase...\n');

    for (let i = 0; i < f1NewsData.length; i++) {
      const newsItem = f1NewsData[i];
      const newsItemRef = push(newsRef);

      await set(newsItemRef, newsItem);
      console.log(`✅ Added: ${newsItem.title}`);
    }

    console.log(
      `\n🎉 Successfully added ${f1NewsData.length} news articles to Firebase!`
    );
    console.log(
      '\n📱 You can now fetch news in your app using the firebaseNewsService.'
    );
  } catch (error) {
    console.error('❌ Error populating news:', error);
  }
}

// Run the script
populateNews();
