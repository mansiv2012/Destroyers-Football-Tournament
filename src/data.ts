import { Player, PlayerStats, PointRules, MatchReport, WeeklyChallenge, CustomRecord } from "./types";

export const DEFAULT_POINT_RULES: PointRules = {
  // GK
  cleanSheetsGK: 10,
  saves: 3,
  penaltySaves: 7,
  goalsConceded: -1,

  // Defender
  tackles: 3,
  clearances: 1,
  blocks: 2,
  cleanSheetsDef: 10,

  // Midfielder
  chancesCreated: 4,
  interceptions: 2,
  keyPasses: 3,

  // Attacker
  goals: 8,
  bigChancesMissed: -1,
  assists: 4,

  // Positive Section
  motm: 12,
  winningGoals: 4,
  winningPenalties: 4,
  fairPlay: 2,
  wins: 3,
  draws: 1,
  losses: 0,

  // Negative Section
  fouls: -2,
  ownGoals: -4,
  penaltiesMissed: -1,
  dissent: -1,
};

const EMPTY_STATS: PlayerStats = {
  cleanSheetsGK: 0, saves: 0, penaltySaves: 0, goalsConceded: 0,
  tackles: 0, clearances: 0, blocks: 0, cleanSheetsDef: 0,
  chancesCreated: 0, interceptions: 0, keyPasses: 0,
  goals: 0, bigChancesMissed: 0, assists: 0,
  motm: 0, winningGoals: 0, winningPenalties: 0, fairPlay: 0, wins: 0, draws: 0, losses: 0,
  fouls: 0, ownGoals: 0, penaltiesMissed: 0, dissent: 0,
  customBonusPoints: 0, customMinusPoints: 0,
};

export const INITIAL_PLAYERS: Player[] = [
  { id: "talha", name: "Talha", positions: [], avatarColor: "from-blue-500 to-cyan-600", stats: { ...EMPTY_STATS }, todayStats: { ...EMPTY_STATS }, totalPoints: 0, ppm: 0, rank: 0 },
  { id: "toha", name: "Toha", positions: [], avatarColor: "from-emerald-400 to-teal-500", stats: { ...EMPTY_STATS }, todayStats: { ...EMPTY_STATS }, totalPoints: 0, ppm: 0, rank: 0 },
  { id: "mansiv", name: "Mansiv", positions: [], avatarColor: "from-teal-400 to-emerald-600", stats: { ...EMPTY_STATS }, todayStats: { ...EMPTY_STATS }, totalPoints: 0, ppm: 0, rank: 0 },
  { id: "mahmud", name: "Mahmud", positions: [], avatarColor: "from-rose-500 to-orange-500", stats: { ...EMPTY_STATS }, todayStats: { ...EMPTY_STATS }, totalPoints: 0, ppm: 0, rank: 0 },
  { id: "dihan", name: "Dihan", positions: [], avatarColor: "from-violet-500 to-fuchsia-500", stats: { ...EMPTY_STATS }, todayStats: { ...EMPTY_STATS }, totalPoints: 0, ppm: 0, rank: 0 },
  { id: "farhan", name: "Farhan", positions: [], avatarColor: "from-amber-500 to-red-600", stats: { ...EMPTY_STATS }, todayStats: { ...EMPTY_STATS }, totalPoints: 0, ppm: 0, rank: 0 },
  { id: "arush", name: "Arush", positions: [], avatarColor: "from-purple-500 to-indigo-600", stats: { ...EMPTY_STATS }, todayStats: { ...EMPTY_STATS }, totalPoints: 0, ppm: 0, rank: 0 },
  { id: "omar", name: "Omar", positions: [], avatarColor: "from-pink-500 to-rose-600", stats: { ...EMPTY_STATS }, todayStats: { ...EMPTY_STATS }, totalPoints: 0, ppm: 0, rank: 0 },
  { id: "apurbo", name: "Apurbo", positions: [], avatarColor: "from-indigo-400 to-blue-600", stats: { ...EMPTY_STATS }, todayStats: { ...EMPTY_STATS }, totalPoints: 0, ppm: 0, rank: 0 },
  { id: "zarif", name: "Zarif", positions: [], avatarColor: "from-sky-400 to-blue-500", stats: { ...EMPTY_STATS }, todayStats: { ...EMPTY_STATS }, totalPoints: 0, ppm: 0, rank: 0 },
  { id: "azmain", name: "Azmain", positions: [], avatarColor: "from-lime-500 to-emerald-600", stats: { ...EMPTY_STATS }, todayStats: { ...EMPTY_STATS }, totalPoints: 0, ppm: 0, rank: 0 },
  { id: "raheel", name: "Raheel", positions: [], avatarColor: "from-orange-400 to-red-500", stats: { ...EMPTY_STATS }, todayStats: { ...EMPTY_STATS }, totalPoints: 0, ppm: 0, rank: 0 },
  { id: "yasin", name: "Yasin", positions: [], avatarColor: "from-cyan-500 to-blue-600", stats: { ...EMPTY_STATS }, todayStats: { ...EMPTY_STATS }, totalPoints: 0, ppm: 0, rank: 0 },
  { id: "apon", name: "Apon", positions: [], avatarColor: "from-yellow-500 to-orange-600", stats: { ...EMPTY_STATS }, todayStats: { ...EMPTY_STATS }, totalPoints: 0, ppm: 0, rank: 0 },
  { id: "rudro", name: "Rudro", positions: [], avatarColor: "from-amber-400 to-orange-500", stats: { ...EMPTY_STATS }, todayStats: { ...EMPTY_STATS }, totalPoints: 0, ppm: 0, rank: 0 },
  { id: "dinham", name: "Dinham", positions: [], avatarColor: "from-blue-400 to-indigo-500", stats: { ...EMPTY_STATS }, todayStats: { ...EMPTY_STATS }, totalPoints: 0, ppm: 0, rank: 0 },
  { id: "owais", name: "Owais", positions: [], avatarColor: "from-teal-400 to-cyan-500", stats: { ...EMPTY_STATS }, todayStats: { ...EMPTY_STATS }, totalPoints: 0, ppm: 0, rank: 0 },
];

export const INITIAL_MATCH_REPORTS: MatchReport[] = [];

export const INITIAL_WEEKLY_CHALLENGES: WeeklyChallenge[] = [];

// Calculate player's points based on stats and rules
export function calculatePlayerPoints(stats: PlayerStats, rules: PointRules): number {
  let points = 0;

  // GK Section
  points += (stats.cleanSheetsGK || 0) * rules.cleanSheetsGK;
  points += (stats.saves || 0) * rules.saves;
  points += (stats.penaltySaves || 0) * rules.penaltySaves;
  points += (stats.goalsConceded || 0) * rules.goalsConceded;

  // Defender Section
  points += (stats.tackles || 0) * rules.tackles;
  points += (stats.clearances || 0) * rules.clearances;
  points += (stats.blocks || 0) * rules.blocks;
  points += (stats.cleanSheetsDef || 0) * rules.cleanSheetsDef;

  // Midfielder Section
  points += (stats.chancesCreated || 0) * rules.chancesCreated;
  points += (stats.interceptions || 0) * rules.interceptions;
  points += (stats.keyPasses || 0) * rules.keyPasses;

  // Attacker Section
  points += (stats.goals || 0) * rules.goals;
  points += (stats.bigChancesMissed || 0) * rules.bigChancesMissed;
  points += (stats.assists || 0) * rules.assists;

  // Positive Section
  points += (stats.motm || 0) * rules.motm;
  points += (stats.winningGoals || 0) * rules.winningGoals;
  points += (stats.winningPenalties || 0) * rules.winningPenalties;
  points += (stats.fairPlay || 0) * rules.fairPlay;
  points += (stats.wins || 0) * rules.wins;
  points += (stats.draws || 0) * rules.draws;
  points += (stats.losses || 0) * rules.losses;

  // Negative Section
  points += (stats.fouls || 0) * rules.fouls;
  points += (stats.ownGoals || 0) * rules.ownGoals;
  points += (stats.penaltiesMissed || 0) * rules.penaltiesMissed;
  points += (stats.dissent || 0) * rules.dissent;

  // Custom Bonus and Minus Points
  points += (stats.customBonusPoints || 0);
  points -= (stats.customMinusPoints || 0);

  return Number(points.toFixed(1));
}

// Compute player points and ranking (including optional challenge bonus)
export function updatePlayersWithPointsAndRanks(players: Player[], rules: PointRules, challenges: WeeklyChallenge[] = []): Player[] {
  // 1. Calculate points and PPM
  const playersWithPoints = players.map(p => {
    let totalPoints = calculatePlayerPoints(p.stats, rules);
    
    // Calculate challenge bonus points
    const challengeBonus = challenges
      .filter(c => c.completedPlayerIds.includes(p.id))
      .reduce((sum, c) => sum + c.pointsReward, 0);

    totalPoints += challengeBonus;

    const wins = p.stats.wins || 0;
    const draws = p.stats.draws || 0;
    const losses = p.stats.losses || 0;
    const totalMatches = wins + draws + losses;

    const customBonus = p.stats.customBonusPoints || 0;
    const customMinus = p.stats.customMinusPoints || 0;

    const baseAndChallengePoints = totalPoints - customBonus + customMinus;
    const basePpm = totalMatches > 0 ? (baseAndChallengePoints / totalMatches) : 0;
    const finalPpm = basePpm + customBonus - customMinus;

    return {
      ...p,
      todayStats: p.todayStats || { ...EMPTY_STATS },
      totalPoints: Number(totalPoints.toFixed(1)),
      ppm: Number(finalPpm.toFixed(2)),
    };
  });

  // 2. Sort descending by ppm, using totalPoints as tie breaker
  const sorted = [...playersWithPoints].sort((a, b) => b.ppm - a.ppm || b.totalPoints - a.totalPoints);

  // 3. Assign ranks (handle ties nicely)
  return playersWithPoints.map(p => {
    const index = sorted.findIndex(s => s.id === p.id);
    return {
      ...p,
      rank: index + 1,
    };
  });
}

export function calculateUnbeatenStreak(playerId: string, matches: MatchReport[]): number {
  const chronologicalMatches = [...matches].reverse();
  
  let currentStreak = 0;
  let maxStreak = 0;

  chronologicalMatches.forEach((m) => {
    const inTeamA = m.teamASquad?.includes(playerId) || false;
    const inTeamB = m.teamBSquad?.includes(playerId) || false;

    if (!inTeamA && !inTeamB) return; // Player did not play this match

    const scoreA = m.scoreA;
    const scoreB = m.scoreB;
    let isUnbeaten = false;

    if (scoreA === scoreB) {
      isUnbeaten = true; // Draw is unbeaten
    } else if (scoreA > scoreB) {
      isUnbeaten = inTeamA; // Team A won and player was in Team A
    } else {
      isUnbeaten = inTeamB; // Team B won and player was in Team B
    }

    if (isUnbeaten) {
      currentStreak += 1;
      if (currentStreak > maxStreak) {
        maxStreak = currentStreak;
      }
    } else {
      currentStreak = 0; // Lost, reset streak
    }
  });

  return maxStreak;
}

export function autoCheckAndBreakRecords(
  players: Player[],
  matches: MatchReport[],
  customRecords: CustomRecord[]
): { updatedRecords: CustomRecord[]; brokenNotification?: string } {
  let changed = false;
  let notification: string | undefined = undefined;

  const updated = customRecords.map((rec) => {
    // Determine metric
    let metricName = rec.metric;
    if (!metricName) {
      const lowerTitle = rec.title.toLowerCase();
      if (lowerTitle.includes("clean sheet")) {
        metricName = "cleanSheetsGK";
      } else if (lowerTitle.includes("fastest goal")) {
        metricName = "fastestGoalSeconds";
      } else if (lowerTitle.includes("unbeaten") || lowerTitle.includes("streak")) {
        metricName = "unbeatenStreak";
      } else if (lowerTitle.includes("goal")) {
        metricName = "goals";
      } else if (lowerTitle.includes("assist")) {
        metricName = "assists";
      } else if (lowerTitle.includes("save")) {
        metricName = "saves";
      } else if (lowerTitle.includes("tackle")) {
        metricName = "tackles";
      } else if (lowerTitle.includes("mvp") || lowerTitle.includes("motm")) {
        metricName = "motm";
      }
    }

    if (!metricName) return rec;

    // Parse current record value (e.g. "12 Clean Sheets" -> 12, "4.2 seconds" -> 4.2)
    const numMatch = rec.value.match(/[\d.]+/);
    if (!numMatch) return rec;
    const currentRecordVal = parseFloat(numMatch[0]);

    // Find best player
    let bestPlayer: Player | null = null;
    let bestVal = metricName === "fastestGoalSeconds" ? Infinity : -Infinity;

    players.forEach((p) => {
      let pVal = 0;
      if (metricName === "unbeatenStreak") {
        pVal = calculateUnbeatenStreak(p.id, matches);
      } else {
        pVal = (p.stats[metricName as keyof PlayerStats] || 0) as number;
      }

      if (metricName === "fastestGoalSeconds") {
        if (pVal > 0 && pVal < bestVal) {
          bestVal = pVal;
          bestPlayer = p;
        }
      } else {
        if (pVal > bestVal) {
          bestVal = pVal;
          bestPlayer = p;
        }
      }
    });

    // Check if broken
    let isBroken = false;
    if (metricName === "fastestGoalSeconds") {
      isBroken = bestPlayer !== null && bestVal < currentRecordVal && bestVal > 0;
    } else {
      isBroken = bestPlayer !== null && bestVal > currentRecordVal;
    }

    if (isBroken && bestPlayer) {
      changed = true;
      let newValueStr = "";
      let newBreakStr = "";

      if (metricName === "fastestGoalSeconds") {
        newValueStr = `${bestVal} seconds`;
        newBreakStr = `Score a goal in less than ${bestVal} seconds`;
      } else if (metricName === "unbeatenStreak") {
        newValueStr = `${bestVal} Matches Unbeaten`;
        newBreakStr = `Go ${bestVal + 1} matches unbeaten in a row`;
      } else if (metricName === "cleanSheetsGK") {
        newValueStr = `${bestVal} Clean Sheets`;
        newBreakStr = `Keep ${bestVal + 1} clean sheets in a single season`;
      } else {
        const suffix = rec.value.replace(/[\d.]+/g, "").trim();
        newValueStr = `${bestVal} ${suffix || rec.category || "points"}`;
        newBreakStr = `Achieve more than ${bestVal} ${suffix || rec.category || "points"}`;
      }

      notification = `🎉 RECORD BROKEN! ${bestPlayer.name} has broken the record for "${rec.title}" with a performance of ${newValueStr}!`;

      return {
        ...rec,
        holderName: bestPlayer.name,
        value: newValueStr,
        howToBreak: newBreakStr,
        metric: metricName,
      };
    }

    return {
      ...rec,
      metric: metricName,
    };
  });

  return { updatedRecords: updated, brokenNotification: notification };
}

export const INITIAL_CUSTOM_RECORDS: CustomRecord[] = [
  {
    id: "rec-1",
    title: "Most Clean Sheets in a Single Season",
    description: "Kept a clean sheet in almost every single matchday of the league.",
    holderName: "Dihan",
    value: "12 Clean Sheets",
    category: "Goalkeeping",
    howToBreak: "Keep 13 clean sheets in a single season",
    metric: "cleanSheetsGK",
  },
  {
    id: "rec-2",
    title: "Fastest Goal in Tournament History",
    description: "Scored within seconds of the opening whistle.",
    holderName: "Apurbo",
    value: "4.2 seconds",
    category: "Goals",
    howToBreak: "Score a goal in less than 4.2 seconds",
    metric: "fastestGoalSeconds",
  },
  {
    id: "rec-3",
    title: "Unbeaten Match Streak",
    description: "Went a massive run of games without suffering a single loss.",
    holderName: "Talha",
    value: "8 Matches Unbeaten",
    category: "Wins/Streak",
    howToBreak: "Go 9 matches unbeaten in a row",
    metric: "unbeatenStreak",
  }
];

