import React, { useState, useEffect } from "react";
import { Player, PointRules, MatchReport, WeeklyChallenge, Poll } from "./types";
import {
  DEFAULT_POINT_RULES,
  INITIAL_PLAYERS,
  INITIAL_MATCH_REPORTS,
  INITIAL_WEEKLY_CHALLENGES,
  updatePlayersWithPointsAndRanks,
} from "./data";
import PlayerProfileView from "./components/PlayerProfileView";
import LeaderboardView from "./components/LeaderboardView";
import PointsSystemView from "./components/PointsSystemView";
import MatchReportView from "./components/MatchReportView";
import ChallengeView from "./components/ChallengeView";
import SettingsView from "./components/SettingsView";
import AdminPanel from "./components/AdminPanel";
import PlayerCompareModal from "./components/PlayerCompareModal";
import {
  Trophy,
  User,
  ListOrdered,
  BookOpen,
  CalendarDays,
  Flame,
  Settings,
  Lock,
  Unlock,
} from "lucide-react";

export default function App() {
  // --- Persistent Storage State ---
  const [rules, setRules] = useState<PointRules>(() => {
    const saved = localStorage.getItem("road5_rules_v2");
    return saved ? JSON.parse(saved) : DEFAULT_POINT_RULES;
  });

  const [challenges, setChallenges] = useState<WeeklyChallenge[]>(() => {
    const saved = localStorage.getItem("road5_challenges");
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as WeeklyChallenge[];
        // Check if challenges are empty or any challenge is missing the 'week' property
        const needsMigration = parsed.length === 0 || parsed.some((c) => typeof c.week !== "number");
        if (needsMigration) {
          // Keep current completion states if we can match by challenge ID, but use default structured challenges
          return INITIAL_WEEKLY_CHALLENGES.map((initChall) => {
            const matchedOld = parsed.find(
              (o) => o.id === initChall.id || o.title.toLowerCase() === initChall.title.toLowerCase()
            );
            return {
              ...initChall,
              completedPlayerIds: matchedOld ? matchedOld.completedPlayerIds : [],
            };
          });
        }
        return parsed;
      } catch (e) {
        return INITIAL_WEEKLY_CHALLENGES;
      }
    }
    return INITIAL_WEEKLY_CHALLENGES;
  });

  const [players, setPlayers] = useState<Player[]>(() => {
    const saved = localStorage.getItem("road5_players");
    if (saved) {
      return JSON.parse(saved);
    }
    // If no local storage, compute initial scores using initial player stats, rules, and challenges
    return updatePlayersWithPointsAndRanks(INITIAL_PLAYERS, DEFAULT_POINT_RULES, INITIAL_WEEKLY_CHALLENGES);
  });

  const [matches, setMatches] = useState<MatchReport[]>(() => {
    const saved = localStorage.getItem("road5_matches");
    return saved ? JSON.parse(saved) : INITIAL_MATCH_REPORTS;
  });

  const [polls, setPolls] = useState<Poll[]>(() => {
    const saved = localStorage.getItem("road5_polls");
    if (saved) return JSON.parse(saved);
    return [
      {
        id: "poll-motm-week-3",
        title: "Matchday 3 Man of the Match",
        description: "Vote for the standout performer of Matchday 3!",
        isActive: true,
        createdAt: new Date().toISOString(),
        options: [
          { id: "opt-1", name: "Mansiv", votes: 0 },
          { id: "opt-2", name: "Toha", votes: 0 },
          { id: "opt-3", name: "Mahmud", votes: 0 },
          { id: "opt-4", name: "Dihan", votes: 0 },
          { id: "opt-5", name: "Talha", votes: 0 },
        ]
      },
      {
        id: "poll-fairplay-week-3",
        title: "Sportsmanship Award (Week 3)",
        description: "Who demonstrated the best sportsmanship and fair play on the pitch?",
        isActive: true,
        createdAt: new Date().toISOString(),
        options: [
          { id: "opt-fp-1", name: "Farhan", votes: 0 },
          { id: "opt-fp-2", name: "Mansiv", votes: 0 },
          { id: "opt-fp-3", name: "Talha", votes: 0 },
          { id: "opt-fp-4", name: "Dihan", votes: 0 },
        ]
      }
    ];
  });

  // --- Tournament and Cloud Load State ---
  const [tournamentId, setTournamentId] = useState(() => {
    return localStorage.getItem("road5_tournament_id") || "road5-championship-2026";
  });
  const [isLoadingFromCloud, setIsLoadingFromCloud] = useState(true);

  useEffect(() => {
    localStorage.setItem("road5_tournament_id", tournamentId);
  }, [tournamentId]);

  // Load from Cloud automatically on startup and whenever tournamentId changes
  useEffect(() => {
    let isMounted = true;
    const loadFromCloud = async () => {
      setIsLoadingFromCloud(true);
      try {
        const response = await fetch(`/api/restore/${tournamentId}`);
        if (response.ok && isMounted) {
          const result = await response.json();
          if (result.success && result.payload) {
            const { players: cloudPlayers, rules: cloudRules, matches: cloudMatches, challenges: cloudChallenges, polls: cloudPolls } = result.payload;
            if (cloudRules) setRules(cloudRules);
            if (cloudMatches) setMatches(cloudMatches);
            if (cloudChallenges) setChallenges(cloudChallenges);
            if (cloudPolls) setPolls(cloudPolls);
            if (cloudPlayers) {
              setPlayers(cloudPlayers);
            } else if (cloudRules && cloudChallenges) {
              const computed = updatePlayersWithPointsAndRanks(INITIAL_PLAYERS, cloudRules, cloudChallenges);
              setPlayers(computed);
            }
            console.log("Successfully loaded data from Cloud database on startup for:", tournamentId);
          }
        }
      } catch (error) {
        console.error("Failed to load data from Cloud on startup:", error);
      } finally {
        if (isMounted) {
          setIsLoadingFromCloud(false);
        }
      }
    };

    loadFromCloud();
    return () => {
      isMounted = false;
    };
  }, [tournamentId]);

  // --- UI Navigation State ---
  const [activeTab, setActiveTab] = useState<string>("profile");
  const [selectedPlayerId, setSelectedPlayerId] = useState<string>("mansiv");
  const [compareOpen, setCompareOpen] = useState(false);
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);
  const [matchToDeleteId, setMatchToDeleteId] = useState<string | null>(null);

  // --- Automatic One-Time Clean Slate Force Reset ---
  useEffect(() => {
    const hasBeenReset = localStorage.getItem("road5_reset_all_zero_v5");
    if (!hasBeenReset) {
      localStorage.removeItem("road5_players");
      localStorage.removeItem("road5_matches");
      localStorage.removeItem("road5_challenges");
      localStorage.removeItem("road5_polls");

      const computedPlayers = updatePlayersWithPointsAndRanks(INITIAL_PLAYERS, DEFAULT_POINT_RULES, INITIAL_WEEKLY_CHALLENGES);
      setPlayers(computedPlayers);
      setMatches(INITIAL_MATCH_REPORTS);
      setChallenges(INITIAL_WEEKLY_CHALLENGES);

      const initialPollsWithZeroVotes: Poll[] = [];
      setPolls(initialPollsWithZeroVotes);

      localStorage.setItem("road5_reset_all_zero_v5", "true");
    }
  }, []);

  const handleSync = async (tournamentId: string) => {
    const payload = {
      players,
      rules,
      matches,
      challenges,
      polls,
    };
    try {
      const response = await fetch("/api/sync", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          tournamentId,
          payload,
        }),
      });
      const result = await response.json();
      return { success: response.ok && result.success, message: result.message || result.error };
    } catch (error) {
      return { success: false, message: "Network error occurred while syncing with the Cloud database." };
    }
  };

  // --- Debounced Auto-sync to Cloud ---
  useEffect(() => {
    if (isLoadingFromCloud) return;

    const delayDebounceFn = setTimeout(() => {
      handleSync(tournamentId);
    }, 1500); // 1.5s debounce to automatically save all local modifications to Cloud

    return () => clearTimeout(delayDebounceFn);
  }, [players, rules, matches, challenges, polls, tournamentId, isLoadingFromCloud]);

  useEffect(() => {
    localStorage.setItem("road5_players", JSON.stringify(players));
  }, [players]);

  useEffect(() => {
    localStorage.setItem("road5_rules_v2", JSON.stringify(rules));
  }, [rules]);

  useEffect(() => {
    localStorage.setItem("road5_matches", JSON.stringify(matches));
  }, [matches]);

  useEffect(() => {
    localStorage.setItem("road5_challenges", JSON.stringify(challenges));
  }, [challenges]);

  useEffect(() => {
    localStorage.setItem("road5_polls", JSON.stringify(polls));
  }, [polls]);

  // --- Dynamic Recalculation Effect ---
  // Whenever point rules or stats are edited, recalculate totalPoints and ranks!
  const handleUpdatePlayers = (updatedRawPlayers: Player[], customChallenges?: WeeklyChallenge[]) => {
    const currentChallenges = customChallenges || challenges;

    // Auto-evaluate challenge completions based on players' latest stats and matches
    const updatedChallenges = currentChallenges.map((challenge) => {
      const completedIds: string[] = [];
      const hasTargetMatches = typeof challenge.targetMatches === "number" && challenge.targetMatches > 1;

      updatedRawPlayers.forEach((player) => {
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

          if (sumValue >= targetX) {
            completedIds.push(player.id);
          }
        } else {
          // Calculate the current cumulative metric value
          const metricValue = (player.stats[challenge.targetMetric as keyof typeof player.stats] || 0) as number;
          if (metricValue >= challenge.targetValue) {
            completedIds.push(player.id);
          }
        }
      });

      return {
        ...challenge,
        completedPlayerIds: completedIds,
      };
    });

    const computed = updatePlayersWithPointsAndRanks(updatedRawPlayers, rules, updatedChallenges);
    setPlayers(computed);
    setChallenges(updatedChallenges);
  };

  const handleUpdateRules = (newRules: PointRules) => {
    setRules(newRules);
    // Force points update for all players based on the new rules and challenges
    const computed = updatePlayersWithPointsAndRanks(players, newRules, challenges);
    setPlayers(computed);
  };

  const handleAddMatch = (newMatch: MatchReport) => {
    setMatches([newMatch, ...matches]);
  };

  const handleDeleteMatch = (matchId: string) => {
    setMatchToDeleteId(matchId);
  };

  const confirmDeleteMatch = () => {
    if (!matchToDeleteId) return;
    const matchToDelete = matches.find(m => m.id === matchToDeleteId);
    if (!matchToDelete) {
      setMatchToDeleteId(null);
      return;
    }

    // Determine Match result for reversion
    let matchResult: "A_WIN" | "B_WIN" | "DRAW" = "DRAW";
    if (matchToDelete.scoreA > matchToDelete.scoreB) {
      matchResult = "A_WIN";
    } else if (matchToDelete.scoreB > matchToDelete.scoreA) {
      matchResult = "B_WIN";
    }

    // Convert scorers list to a map
    const scorersMap: Record<string, number> = {};
    matchToDelete.scorers.forEach(s => {
      scorersMap[s.playerId] = s.goals;
    });

    // Convert assists list to a map
    const assistsMap: Record<string, number> = {};
    matchToDelete.assists.forEach(a => {
      assistsMap[a.playerId] = a.count;
    });

    // Revert affected player stats
    const updatedPlayers = players.map(player => {
      const stats = { ...player.stats };

      const inSquadA = matchToDelete.teamASquad?.includes(player.id) || false;
      const inSquadB = matchToDelete.teamBSquad?.includes(player.id) || false;

      if (inSquadA) {
        if (matchResult === "A_WIN") {
          stats.wins = Math.max(0, (stats.wins || 0) - 1);
        } else if (matchResult === "DRAW") {
          stats.draws = Math.max(0, (stats.draws || 0) - 1);
        } else {
          stats.losses = Math.max(0, (stats.losses || 0) - 1);
        }
      } else if (inSquadB) {
        if (matchResult === "B_WIN") {
          stats.wins = Math.max(0, (stats.wins || 0) - 1);
        } else if (matchResult === "DRAW") {
          stats.draws = Math.max(0, (stats.draws || 0) - 1);
        } else {
          stats.losses = Math.max(0, (stats.losses || 0) - 1);
        }
      }

      // Revert Scorer goals
      const scorerGoals = scorersMap[player.id] || 0;
      if (scorerGoals > 0) {
        stats.goals = Math.max(0, (stats.goals || 0) - scorerGoals);
        const teamWon = (inSquadA && matchResult === "A_WIN") || (inSquadB && matchResult === "B_WIN");
        if (teamWon) {
          stats.winningGoals = Math.max(0, (stats.winningGoals || 0) - 1);
        }
      }

      // Revert Assists
      const playerAssists = assistsMap[player.id] || 0;
      if (playerAssists > 0) {
        stats.assists = Math.max(0, (stats.assists || 0) - playerAssists);
      }

      // Revert Clean sheets
      if (matchToDelete.cleanSheets?.includes(player.id)) {
        if (player.positions.includes("GK")) {
          stats.cleanSheetsGK = Math.max(0, (stats.cleanSheetsGK || 0) - 1);
        } else {
          stats.cleanSheetsDef = Math.max(0, (stats.cleanSheetsDef || 0) - 1);
        }
      }

      // Revert MOTM
      if (matchToDelete.motm === player.id) {
        stats.motm = Math.max(0, (stats.motm || 0) - 1);
      }

      return {
        ...player,
        stats,
      };
    });

    // Update matches list and players list
    setMatches(matches.filter(m => m.id !== matchToDeleteId));
    handleUpdatePlayers(updatedPlayers);
    setMatchToDeleteId(null);
  };

  const handleResetData = () => {
    setRules(DEFAULT_POINT_RULES);
    const computed = updatePlayersWithPointsAndRanks(INITIAL_PLAYERS, DEFAULT_POINT_RULES);
    setPlayers(computed);
    setMatches(INITIAL_MATCH_REPORTS);
    setChallenges(INITIAL_WEEKLY_CHALLENGES);
    setSelectedPlayerId("mansiv");
  };

  const handleRestoreData = (restored: {
    players: Player[];
    rules: PointRules;
    matches: MatchReport[];
    challenges: WeeklyChallenge[];
    polls: Poll[];
  }) => {
    setPlayers(restored.players);
    setRules(restored.rules);
    setMatches(restored.matches);
    setChallenges(restored.challenges);
    setPolls(restored.polls);
  };

  const navigationTabs = [
    { id: "profile", label: "Player Profile", icon: User },
    { id: "leaderboard", label: "Leaderboard", icon: ListOrdered },
    { id: "rules", label: "Points System", icon: BookOpen },
    { id: "matches", label: "Match Report", icon: CalendarDays },
    { id: "challenges", label: "Weekly Challenge", icon: Flame },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#060a13] text-gray-100 flex flex-col font-sans">
      {/* HEADER BANNER (Exact Replica) */}
      <header className="border-b border-slate-800 bg-[#0a1122]/90 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Green Soccer Ball Badge mockup */}
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 shadow-md flex items-center justify-center text-white">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-5 h-5 animate-spin-slow"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
                <path d="M2 12h20" />
              </svg>
            </div>
            <div>
              <h1 className="font-display font-black text-base sm:text-lg text-amber-400 tracking-wide uppercase leading-tight">
                DESTROYERS FOOTBALL TOURNAMENT
              </h1>
              <p className="text-[10px] sm:text-xs font-mono text-slate-400 mt-0.5">
                June 2026 • Monthly Championship
              </p>
            </div>
          </div>

          {/* Admin Lock status in header */}
          <div>
            <button
              onClick={() => setActiveTab(activeTab === "admin" ? "profile" : "admin")}
              className={`h-9 px-3.5 rounded-xl border font-display font-semibold text-xs flex items-center gap-2 transition-all cursor-pointer ${
                activeTab === "admin"
                  ? "bg-teal-500/15 border-teal-500/55 text-teal-400"
                  : "bg-[#0f172a] border-slate-800 text-slate-400 hover:text-slate-200"
              }`}
            >
              {activeTab === "admin" ? (
                <>
                  <Unlock className="w-3.5 h-3.5" />
                  Admin Controls
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5" />
                  Admin Panel
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* CORE APPLICATION CONTAINER */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">

        {/* TAB BAR NAVIGATION */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 border-b border-slate-800/80 no-scrollbar">
          {navigationTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold font-display tracking-wide border transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? "bg-teal-500 text-white border-teal-400 shadow-lg shadow-teal-500/10"
                    : "bg-slate-900/40 border-slate-800/80 text-slate-400 hover:border-slate-700/60 hover:text-slate-200"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* ACTIVE MODULE CONTAINER */}
        <div className="min-h-[60vh]">
          {activeTab === "profile" && (
            <PlayerProfileView
              players={players}
              selectedPlayerId={selectedPlayerId}
              onSelectPlayer={setSelectedPlayerId}
              rules={rules}
              onCompareClick={() => setCompareOpen(true)}
              onUpdatePlayers={handleUpdatePlayers}
              isAdminUnlocked={isAdminUnlocked}
              onSetAdminUnlocked={setIsAdminUnlocked}
            />
          )}

          {activeTab === "leaderboard" && (
            <LeaderboardView
              players={players}
              onSelectPlayer={(id) => {
                setSelectedPlayerId(id);
                setActiveTab("profile");
              }}
              onCompareClick={() => setCompareOpen(true)}
            />
          )}

          {activeTab === "rules" && <PointsSystemView rules={rules} />}

          {activeTab === "matches" && (
            <MatchReportView
              matches={matches}
              players={players}
              isAdminUnlocked={isAdminUnlocked}
              onDeleteMatch={handleDeleteMatch}
              onAddMatchClick={() => {
                setActiveTab("admin");
              }}
            />
          )}

          {activeTab === "challenges" && (
            <ChallengeView
              challenges={challenges}
              players={players}
              matches={matches}
              selectedPlayerId={selectedPlayerId}
              onSelectPlayer={setSelectedPlayerId}
              isAdminUnlocked={isAdminUnlocked}
            />
          )}

          {activeTab === "settings" && (
            <SettingsView
              players={players}
              rules={rules}
              matches={matches}
              challenges={challenges}
              polls={polls}
              tournamentId={tournamentId}
              setTournamentId={setTournamentId}
              onRestoreData={handleRestoreData}
              onSync={handleSync}
            />
          )}

          {activeTab === "admin" && (
            <AdminPanel
              players={players}
              onUpdatePlayers={handleUpdatePlayers}
              rules={rules}
              onUpdateRules={handleUpdateRules}
              matches={matches}
              onAddMatch={handleAddMatch}
              onResetData={handleResetData}
              isAdminUnlocked={isAdminUnlocked}
              onSetAdminUnlocked={setIsAdminUnlocked}
              challenges={challenges}
              onUpdateChallenges={(updatedChallenges) => {
                setChallenges(updatedChallenges);
                handleUpdatePlayers(players, updatedChallenges);
              }}
              tournamentId={tournamentId}
              onSync={handleSync}
            />
          )}
        </div>
      </main>

      {/* DETAILED PLAYER COMPARE MODAL */}
      {compareOpen && (
        <PlayerCompareModal
          players={players}
          playerAId=""
          onClose={() => setCompareOpen(false)}
          rules={rules}
        />
      )}

      {/* CUSTOM DELETE MATCH CONFIRMATION MODAL */}
      {matchToDeleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md bg-[#0b1329] border border-slate-800 rounded-2xl shadow-2xl p-6 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-rose-500/10 border border-rose-500/25 flex items-center justify-center text-rose-400 shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                </svg>
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-display font-bold text-slate-100 uppercase tracking-wider">Revert Match Report?</h3>
                <p className="text-xs text-slate-400 leading-relaxed font-sans">
                  Are you sure you want to delete this match report? This will instantly revert all goals, assists, clean sheets, match wins, and MVP points associated with this match in real-time!
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                onClick={() => setMatchToDeleteId(null)}
                className="px-4 py-2 bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs font-semibold text-slate-400 rounded-xl transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={confirmDeleteMatch}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white rounded-xl transition-all cursor-pointer shadow-lg shadow-rose-600/15"
              >
                Yes, Delete & Revert
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="border-t border-slate-800 bg-[#0a1122]/30 py-6 text-center text-xs text-slate-500 font-mono">
        <p>© 2026 DESTROYERS FOOTBALL ASSOCIATION. All rights reserved.</p>
        <p className="mt-1 text-[10px]">Data updates live via dynamic coordinator terminal logs.</p>
      </footer>
    </div>
  );
}
