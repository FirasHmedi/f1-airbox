/**
 * F1 Team Colors
 * Official team colors for F1 teams
 */

export const TEAM_COLORS: Record<string, string> = {
    'Red Bull Racing': '#1E41FF', // Red Bull Blue
    'Ferrari': '#DC143C', // Ferrari Red
    'McLaren': '#FF8700', // McLaren Orange
    'Mercedes': '#00D2BE', // Mercedes Teal
    'Aston Martin': '#006F62', // Aston Martin Green
    'Alpine': '#0090FF', // Alpine Blue
    'Williams': '#005AFF', // Williams Blue
    'Racing Bulls': '#3671C6', // Racing Bulls Blue
    'Sauber': '#9B0000', // Sauber Red
    'Haas': '#FFFFFF', // Haas White
};

export const getTeamColor = (teamName: string): string => {
    return TEAM_COLORS[teamName] || '#FF0000'; // Default red if team not found
};
