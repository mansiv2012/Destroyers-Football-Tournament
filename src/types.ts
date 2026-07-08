export interface PlayerStats {
  // GK Section
  cleanSheetsGK: number;
  saves: number;
  penaltySaves: number;
  goalsConceded: number;

  // Defender Section
  tackles: number;
  clearances: number;
  blocks: number;
  cleanSheetsDef: number;

  // Midfielder Section
  chancesCreated: number;
  interceptions: number;
  keyPasses: number;

  // Attacker Section
  goals: number;
  bigChancesMissed: number;
  assists: number;

  // Positive Section
  motm: number;
  winningGoals: number;
  winningPenalties: number;
  fairPlay: number;
  wins: number;
  draws: number;
  losses: number;

  // Negative Section
  fouls: number;
  ownGoals: number;
  penaltiesMissed: number;
  dissent: number;
  
  fastestGoalSeconds?: number;
  customBonusPoints?: number;
  customMinusPoints?: number;
}

export interface Player {
  id: string;
  name: string;
  positions: string[]; // e.g. ["DW", "DD", "DL"]
  avatarColor: string; // Tailwind hex or class
  stats: PlayerStats;
  todayStats?: PlayerStats;
  totalPoints: number;
  ppm: number;
  rank: number;
}

export interface PointRules {
  // GK
  cleanSheetsGK: number;
  saves: number;
  penaltySaves: number;
  goalsConceded: number;

  // Defender
  tackles: number;
  clearances: number;
  blocks: number;
  cleanSheetsDef: number;

  // Midfielder
  chancesCreated: number;
  interceptions: number;
  keyPasses: number;

  // Attacker
  goals: number;
  bigChancesMissed: number;
  assists: number;

  // Positive
  motm: number;
  winningGoals: number;
  winningPenalties: number;
  fairPlay: number;
  wins: number;
  draws: number;
  losses: number;

  // Negative
  fouls: number;
  ownGoals: number;
  penaltiesMissed: number;
  dissent: number;
}

export interface MatchReport {
  id: string;
  date: string;
  matchTitle: string; // e.g. "Matchday 1"
  teamA: string;
  teamB: string;
  scoreA: number;
  scoreB: number;
  scorers: { playerId: string; goals: number }[];
  assists: { playerId: string; count: number }[];
  motm: string; // playerId
  cleanSheets: string[]; // playerIds
  teamASquad?: string[];
  teamBSquad?: string[];
}

export interface VoteOption {
  playerId: string;
  votes: number;
}

export interface WeeklyChallenge {
  id: string;
  week: number; // 1, 2, 3, or 4
  title: string;
  description: string;
  targetMetric: keyof PlayerStats;
  targetValue: number;
  targetMatches?: number; // Optional secondary target: e.g. score 2 goals in 3 separate matches
  pointsReward: number;
  completedPlayerIds: string[];
}

export interface CustomRecord {
  id: string;
  title: string;
  description: string;
  holderName: string;
  value: string;
  category: string;
  howToBreak?: string;
  metric?: string;
}

export interface PollOption {
  id: string;
  name: string;
  votes: number;
}

export interface Poll {
  id: string;
  title: string;
  description: string;
  options: PollOption[];
  isActive: boolean;
  createdAt: string;
}

