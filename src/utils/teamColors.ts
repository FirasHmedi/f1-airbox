/**
 * F1 Team Colors
 * Official team colors for F1 teams
 */

export const TEAM_COLORS: Record<string, string> = {
  'Red Bull Racing': '#1E41FF', // Red Bull Blue
  'Red Bull': '#1E41FF', // Red Bull Blue (alternative name)
  Ferrari: '#DC143C', // Ferrari Red
  McLaren: '#FF8700', // McLaren Orange
  Mercedes: '#00D2BE', // Mercedes Teal
  'Aston Martin': '#006F62', // Aston Martin Green
  Alpine: '#0090FF', // Alpine Blue
  Williams: '#005AFF', // Williams Blue
  'Racing Bulls': '#3671C6', // Racing Bulls Blue
  'Visa Cash App RB': '#3671C6', // Racing Bulls Blue (alternative name)
  Sauber: '#9B0000', // Sauber Red
  'Stake F1 Team Kick Sauber': '#9B0000', // Sauber Red (alternative name)
  Haas: '#FFFFFF', // Haas White
  'MoneyGram Haas F1 Team': '#FFFFFF', // Haas White (alternative name)
};

export const getTeamColor = (teamName: string): string => {
  // Try exact match first
  if (TEAM_COLORS[teamName]) {
    return TEAM_COLORS[teamName];
  }

  // Try partial matches for common team name variations
  const lowerTeamName = teamName.toLowerCase();

  if (lowerTeamName.includes('red bull')) return '#1E41FF';
  if (lowerTeamName.includes('ferrari')) return '#DC143C';
  if (lowerTeamName.includes('mclaren')) return '#FF8700';
  if (lowerTeamName.includes('mercedes')) return '#00D2BE';
  if (lowerTeamName.includes('aston martin')) return '#006F62';
  if (lowerTeamName.includes('alpine')) return '#0090FF';
  if (lowerTeamName.includes('williams')) return '#005AFF';
  if (
    lowerTeamName.includes('racing bulls') ||
    lowerTeamName.includes('visa cash')
  )
    return '#3671C6';
  if (lowerTeamName.includes('sauber') || lowerTeamName.includes('stake'))
    return '#9B0000';
  if (lowerTeamName.includes('haas') || lowerTeamName.includes('moneygram'))
    return '#FFFFFF';

  // Default to a neutral color instead of red
  return '#666666'; // Gray as default
};
