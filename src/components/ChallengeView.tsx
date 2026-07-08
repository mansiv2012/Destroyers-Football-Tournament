import React, { useState } from "react";
import { WeeklyChallenge, Player, PlayerStats, MatchReport } from "../types";
import {
  Trophy,
  CheckCircle,
  Flame,
  Users,
  Sparkles,
  Plus,
  Trash2,
  Calendar,
  ChevronDown,
  User,
  Check,
  Award,
  PlusCircle,
  Undo
} from "lucide-react";

interface ChallengeViewProps {
  challenges: WeeklyChallenge[];
  players: Player[];
  matches: MatchReport[];
  isAdminUnlocked?: boolean;
  selectedPlayerId?: string;
  onSelectPlayer?: (id: string) => void;
}

const WEEK_DATES = [
  { week: 1, label: "Week 1", range: "June 1 – June 7", status: "Active" },
  { week: 2, label: "Week 2", range: "June 8 – June 14", status: "Active" },
  { week: 3, label: "Week 3", range: "June 15 – June 21", status: "Active" },
  { week: 4, label: "Week 4", range: "June 22 – June 28", status: "Active" },
];

const METRICS_OPTIONS: { value: keyof PlayerStats; label: string }[] = [
  { value: "goals", label: "Goals Scored" },
  { value: "assists", label: "Assists Provided" },
  { value: "tackles", label: "Tackles Made" },
  { value: "saves", label: "GK Saves" },
  { value: "cleanSheetsGK", label: "GK Clean Sheets" },
  { value: "cleanSheetsDef", label: "Defender Clean Sheets" },
  { value: "chancesCreated", label: "Chances Created" },
  { value: "interceptions", label: "Interceptions" },
  { value: "keyPasses", label: "Key Passes" },
  { value: "clearances", label: "Clearances" },
  { value: "blocks", label: "Blocks" },
  { value: "motm", label: "MOTM Awards" },
  { value: "wins", label: "Wins" },
];

export default function ChallengeView({
  challenges,
  players,
  matches = [],
  isAdminUnlocked = false,
  selectedPlayerId = "mansiv",
  onSelectPlayer,
}: ChallengeViewProps) {
  const [selectedWeek, setSelectedWeek] = useState<number>(1);

  // Helper to fetch player object by ID
  const activePlayer = players.find((p) => p.id === selectedPlayerId) || players[0];

  // Filter challenges for the selected week
  const weekChallenges = challenges.filter((c) => c.week === selectedWeek);

  const getPlayerName = (id: string) => {
    return players.find((p) => p.id === id)?.name || id;
  };

  const getPlayerColor = (id: string) => {
    return players.find((p) => p.id === id)?.avatarColor || "from-gray-500 to-slate-600";
  };

  // Calculate stats progress with support for matches
  const getPlayerProgress = (player: Player, challenge: WeeklyChallenge) => {
    const hasTargetMatches = typeof challenge.targetMatches === "number" && challenge.targetMatches > 1;

    if (hasTargetMatches) {
      const limitY = challenge.targetMatches || 1;
      const targetX = challenge.targetValue;

      // Find all matches the player played in
      const playerMatches = matches.filter(
        (m) =>
          m.teamASquad?.includes(player.id) ||
          m.teamBSquad?.includes(player.id) ||
          m.scorers?.some((s) => s.playerId === player.id) ||
          m.assists?.some((a) => a.playerId === player.id) ||
          m.motm === player.id ||
          m.cleanSheets?.includes(player.id)
      );

      let matchValues: number[] = [];
      const trackedMetrics = ["goals", "assists", "motm", "cleanSheetsGK", "cleanSheetsDef", "wins"];

      if (trackedMetrics.includes(challenge.targetMetric)) {
        playerMatches.forEach((m) => {
          let valueInMatch = 0;
          if (challenge.targetMetric === "goals") {
            const s = m.scorers?.find((item) => item.playerId === player.id);
            valueInMatch = s ? s.goals : 0;
          } else if (challenge.targetMetric === "assists") {
            const a = m.assists?.find((item) => item.playerId === player.id);
            valueInMatch = a ? a.count : 0;
          } else if (challenge.targetMetric === "motm") {
            valueInMatch = m.motm === player.id ? 1 : 0;
          } else if (challenge.targetMetric === "cleanSheetsGK" || challenge.targetMetric === "cleanSheetsDef") {
            valueInMatch = m.cleanSheets?.includes(player.id) ? 1 : 0;
          } else if (challenge.targetMetric === "wins") {
            const isInTeamA = m.teamASquad?.includes(player.id);
            const isInTeamB = m.teamBSquad?.includes(player.id);
            if (isInTeamA && m.scoreA > m.scoreB) {
              valueInMatch = 1;
            } else if (isInTeamB && m.scoreB > m.scoreA) {
              valueInMatch = 1;
            }
          }
          matchValues.push(valueInMatch);
        });
      } else {
        // Fallback: distribute overall stats among the played matches
        const totalStat = (player.stats[challenge.targetMetric as keyof typeof player.stats] || 0) as number;
        const numMatches = Math.max(1, playerMatches.length);
        const baseVal = Math.floor(totalStat / numMatches);
        const remainder = totalStat % numMatches;
        matchValues = Array(numMatches).fill(baseVal);
        for (let i = 0; i < remainder; i++) {
          matchValues[i]++;
        }
      }

      // Sort descending to find the highest-performing matches
      const sortedValues = [...matchValues].sort((a, b) => b - a);

      // Take the sum of the highest Y matches
      const topYValues = sortedValues.slice(0, limitY);
      const sumValue = topYValues.reduce((sum, val) => sum + val, 0);

      const percent = Math.min(100, Math.round((sumValue / targetX) * 100));

      return {
        value: sumValue,
        targetValue: targetX,
        percent,
        isMatchesProgress: true,
      };
    } else {
      const value = (player.stats[challenge.targetMetric as keyof typeof player.stats] || 0) as number;
      const percent = Math.min(100, Math.round((value / challenge.targetValue) * 100));
      return {
        value,
        targetValue: challenge.targetValue,
        percent,
        isMatchesProgress: false,
      };
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* SECTION HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h2 className="text-2xl font-display font-bold text-gray-100 flex items-center gap-2">
            <Flame className="text-orange-500 w-6 h-6 animate-pulse animate-duration-1000" />
            Destroyers Weekly Challenges
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Championship points are on the line! Meet the weekly milestones to claim instant point multipliers.
          </p>
        </div>

        {/* Selected Player Dropdown */}
        <div className="flex items-center gap-3 bg-slate-900/60 border border-slate-800 p-2.5 rounded-xl self-start md:self-auto min-w-[240px]">
          <div className="p-1.5 rounded-lg bg-teal-500/10 text-teal-400">
            <User className="w-4 h-4" />
          </div>
          <div className="flex-1">
            <label className="block text-[10px] font-mono text-slate-500 font-semibold uppercase tracking-wider">
              Viewing Progress For
            </label>
            <select
              value={selectedPlayerId}
              onChange={(e) => onSelectPlayer?.(e.target.value)}
              className="w-full bg-transparent text-xs font-semibold text-slate-200 focus:outline-none cursor-pointer mt-0.5"
            >
              {players.map((p) => (
                <option key={p.id} value={p.id} className="bg-[#0b1329] text-slate-200">
                  {p.name} (Rank #{p.rank})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 4-WEEK GRID SELECTOR TIMELINE */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {WEEK_DATES.map((w) => {
          const isActive = selectedWeek === w.week;

          return (
            <button
              key={w.week}
              onClick={() => setSelectedWeek(w.week)}
              className={`text-center p-4 rounded-2xl border transition-all cursor-pointer relative overflow-hidden flex items-center justify-center h-[60px] ${
                isActive
                  ? "bg-gradient-to-br from-[#0c1b35] to-[#0a1224] border-teal-500/60 shadow-lg shadow-teal-500/5 ring-1 ring-teal-500/30 font-bold"
                  : "bg-slate-900/40 border-slate-800/80 hover:border-slate-700 hover:bg-[#0a1224]/30"
              }`}
            >
              <div className="flex items-center gap-2">
                <span className={`text-xs font-display font-bold uppercase tracking-wider ${
                  isActive ? "text-teal-400" : "text-slate-400"
                }`}>
                  {w.label}
                </span>
                <div className={`w-2 h-2 rounded-full ${isActive ? "bg-emerald-400 animate-ping" : "bg-slate-600"}`} />
              </div>
            </button>
          );
        })}
      </div>

      {/* GRID OF SELECTED WEEK CHALLENGES */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {weekChallenges.length === 0 ? (
          <div className="md:col-span-2 text-center py-12 rounded-2xl border border-slate-800 bg-[#0d1526]/20 text-slate-500 text-sm font-mono space-y-2">
            <Trophy className="w-8 h-8 text-slate-600 mx-auto opacity-40" />
            <p>No challenges found for Week {selectedWeek}.</p>
            {isAdminUnlocked && (
              <p className="text-xs text-teal-400">Use the Admin Panel to establish the first milestone!</p>
            )}
          </div>
        ) : (
          weekChallenges.map((challenge) => {
            const completionCount = challenge.completedPlayerIds.length;
            const { value: playerValue, percent: playerPercent } = getPlayerProgress(activePlayer, challenge);
            const isCompletedByActive = challenge.completedPlayerIds.includes(activePlayer.id);

            return (
              <div
                key={challenge.id}
                className={`relative p-6 rounded-2xl border transition-all duration-300 group overflow-hidden ${
                  isCompletedByActive
                    ? "bg-gradient-to-br from-[#0c242b] via-[#091523] to-[#080d19] border-emerald-500/30 shadow-lg shadow-emerald-500/5"
                    : "bg-[#0d1526]/50 border-slate-800 hover:border-slate-700"
                }`}
              >
                {/* Highlight background glow */}
                <div className={`absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl transition-all duration-500 ${
                  isCompletedByActive ? "bg-emerald-500/5 group-hover:bg-emerald-500/10" : "bg-teal-500/5 group-hover:bg-teal-500/10"
                }`} />

                {/* Card Title & Points Badge */}
                <div className="flex justify-between items-start mb-4 relative z-10">
                  <div className="flex items-center gap-3">
                    <div className={`p-2.5 rounded-xl border transition-all ${
                      isCompletedByActive
                        ? "bg-emerald-500/15 border-emerald-500/25 text-emerald-400"
                        : "bg-amber-500/10 border-amber-500/20 text-amber-500"
                    }`}>
                      <Trophy className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-display font-bold text-lg text-slate-100">
                          {challenge.title}
                        </h3>
                        {isCompletedByActive && (
                          <span className="flex items-center gap-0.5 px-1.5 py-0.5 bg-emerald-500/20 text-[9px] font-mono font-bold text-emerald-400 uppercase rounded">
                            <Check className="w-2.5 h-2.5" /> Done
                          </span>
                        )}
                      </div>
                      <span className="text-xs font-mono text-slate-400">
                        Target: {challenge.targetValue} {challenge.targetMetric.replace(/([A-Z])/g, " $1")}
                        {challenge.targetMatches && challenge.targetMatches > 1 ? ` or more in ${challenge.targetMatches} matches` : ""}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className={`px-2.5 py-1 text-xs font-mono font-bold rounded-lg border ${
                      isCompletedByActive
                        ? "bg-emerald-500/25 border-emerald-500/40 text-emerald-400 animate-pulse"
                        : "bg-teal-500/10 border-teal-500/25 text-teal-400"
                    }`}>
                      +{challenge.pointsReward} Pts
                    </span>
                  </div>
                </div>

                <p className="text-sm text-slate-300 leading-relaxed min-h-[44px] relative z-10 mb-5">
                  {challenge.description}
                </p>

                 {/* Achievers Section */}
                <div className="pt-4 border-t border-slate-800/60 relative z-10">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-mono text-slate-400 flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5" />
                      Completed By ({completionCount})
                    </span>
                  </div>

                  {completionCount === 0 ? (
                    <div className="text-center py-3 rounded-xl border border-dashed border-slate-800/50 bg-slate-900/10 text-slate-500 text-xs font-mono">
                      No player has hit this milestone yet.
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {challenge.completedPlayerIds.map((playerId) => {
                        const name = getPlayerName(playerId);
                        return (
                          <div
                            key={playerId}
                            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900/80 border border-slate-800/80 text-[11px] font-medium text-slate-200"
                          >
                            <span>{name}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* WEEK STANDINGS MATRIX TABLE */}
      <div className="border border-slate-800/80 rounded-2xl bg-[#0a1122]/40 backdrop-blur-md overflow-hidden shadow-xl">
        <div className="p-5 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 bg-[#0e172a]/20">
          <div>
            <h3 className="text-sm font-display font-bold text-slate-100 uppercase tracking-wider flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-teal-400" />
              Week {selectedWeek} Standings Matrix
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Overview of completions and accumulated bonus points for the current tournament week.
            </p>
          </div>
          <div className="px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-[10px] font-mono font-semibold text-emerald-400 self-start sm:self-auto">
            DIRECT LEADERBOARD RECALCULATION ENABLED
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800/80 bg-slate-900/30 text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-4 font-semibold">Rank</th>
                <th className="py-3 px-4 font-semibold">Player</th>
                {weekChallenges.map((challenge, i) => (
                  <th key={challenge.id} className="py-3 px-4 font-semibold max-w-[140px] truncate" title={challenge.title}>
                    Chall #{i + 1}: {challenge.title}
                  </th>
                ))}
                <th className="py-3 px-4 font-semibold text-right">Weekly Bonus</th>
              </tr>
            </thead>
             <tbody className="divide-y divide-slate-800/50">
              {[...players]
                .sort((a, b) => a.rank - b.rank)
                .map((player) => {
                  // Calculate earned bonus points for current selected week
                  const earnedBonus = weekChallenges
                    .filter((c) => c.completedPlayerIds.includes(player.id))
                    .reduce((sum, c) => sum + c.pointsReward, 0);

                  return (
                    <tr
                      key={player.id}
                      onClick={() => onSelectPlayer?.(player.id)}
                      className={`text-xs transition-colors cursor-pointer hover:bg-teal-500/10 ${
                        player.id === selectedPlayerId ? "bg-teal-500/10 font-medium" : ""
                      }`}
                      title={`Click to view challenges progress for ${player.name}`}
                    >
                      {/* Rank */}
                      <td className="py-3.5 px-4 font-mono text-slate-400">
                        #{player.rank}
                      </td>

                      {/* Name */}
                      <td className="py-3.5 px-4 font-semibold">
                        <span className={player.id === selectedPlayerId ? "text-teal-400 font-bold" : "text-slate-200"}>
                          {player.name}
                        </span>
                      </td>

                    {/* Challenges checkmarks */}
                    {weekChallenges.map((challenge) => {
                      const isDone = challenge.completedPlayerIds.includes(player.id);
                      const { value: val, targetValue: target, percent, isMatchesProgress } = getPlayerProgress(player, challenge);

                      return (
                        <td key={challenge.id} className="py-3.5 px-4">
                          {isDone ? (
                            <div className="flex items-center gap-1.5 text-emerald-400 font-semibold font-mono text-[11px]">
                              <CheckCircle className="w-4 h-4 shrink-0" />
                              <span>Completed</span>
                            </div>
                          ) : (
                            <div className="space-y-1 max-w-[120px]">
                              <div className="flex justify-between items-center text-[9px] font-mono text-slate-500">
                                <span>{val} / {target}{isMatchesProgress ? ` (${challenge.targetMatches}m)` : ""}</span>
                                <span>{percent}%</span>
                              </div>
                              <div className="w-full h-1 rounded bg-slate-900 overflow-hidden">
                                <div className="h-full bg-slate-700" style={{ width: `${percent}%` }} />
                              </div>
                            </div>
                          )}
                        </td>
                      );
                    })}

                    {/* Weekly Bonus Points */}
                    <td className="py-3.5 px-4 text-right">
                      {earnedBonus > 0 ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-xs font-mono font-bold text-emerald-400 shadow-md shadow-emerald-500/5">
                          +{earnedBonus} PTS
                        </span>
                      ) : (
                        <span className="text-xs font-mono text-slate-500">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
