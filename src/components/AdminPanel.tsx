import React, { useState } from "react";
import { Player, PointRules, MatchReport, PlayerStats, WeeklyChallenge, Poll } from "../types";
import { Lock, Unlock, Settings, Users, Plus, Save, RotateCcw, FileSpreadsheet, Trash2, CheckCircle2, MinusCircle, PlusCircle, Trophy, Award, Vote } from "lucide-react";

interface AdminPanelProps {
  players: Player[];
  onUpdatePlayers: (players: Player[]) => void;
  rules: PointRules;
  onUpdateRules: (rules: PointRules) => void;
  matches: MatchReport[];
  onAddMatch: (match: MatchReport) => void;
  onResetData: () => void;
  isAdminUnlocked?: boolean;
  onSetAdminUnlocked?: (unlocked: boolean) => void;
  challenges: WeeklyChallenge[];
  onUpdateChallenges: (challenges: WeeklyChallenge[]) => void;
  polls?: Poll[];
  onUpdatePolls?: (updated: Poll[]) => void;
  tournamentId: string;
  onSync: (tournamentId: string) => Promise<{ success: boolean; message: string }>;
}

export default function AdminPanel({
  players,
  onUpdatePlayers,
  rules,
  onUpdateRules,
  matches,
  onAddMatch,
  onResetData,
  isAdminUnlocked = false,
  onSetAdminUnlocked,
  challenges,
  onUpdateChallenges,
  polls = [],
  onUpdatePolls,
  tournamentId,
  onSync,
}: AdminPanelProps) {
  const [pin, setPin] = useState("");
  const isUnlocked = isAdminUnlocked;
  const [isSaving, setIsSaving] = useState(false);

  const handleSaveAll = async () => {
    setIsSaving(true);
    const result = await onSync(tournamentId);
    triggerSuccess(result.message);
    setIsSaving(false);
  };

  const setIsUnlocked = (val: boolean) => {
    if (onSetAdminUnlocked) onSetAdminUnlocked(val);
  };
  const [pinError, setPinError] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState<"accumulate" | "report" | "challenges" | "players" | "rules">("accumulate");

  // Success messages state
  const [successMsg, setSuccessMsg] = useState("");

  // Accumulate Stats Form State
  const [accSelectedPlayerId, setAccSelectedPlayerId] = useState<string>(players[0]?.id || "");
  const [accStats, setAccStats] = useState<PlayerStats>({
    cleanSheetsGK: 0, saves: 0, penaltySaves: 0, goalsConceded: 0,
    tackles: 0, clearances: 0, blocks: 0, cleanSheetsDef: 0,
    chancesCreated: 0, interceptions: 0, keyPasses: 0,
    goals: 0, bigChancesMissed: 0, assists: 0,
    motm: 0, winningGoals: 0, winningPenalties: 0, fairPlay: 0, wins: 0, draws: 0, losses: 0,
    fouls: 0, ownGoals: 0, penaltiesMissed: 0, dissent: 0,
    customBonusPoints: 0, customMinusPoints: 0,
  });

  React.useEffect(() => {
    if (!accSelectedPlayerId && players.length > 0) {
      setAccSelectedPlayerId(players[0].id);
    }
  }, [players, accSelectedPlayerId]);

  // Add Match Report State (Video Match Box Replica)
  const [matchTitle, setMatchTitle] = useState("Matchday 4 Championship");
  const [matchDate, setMatchDate] = useState(() => {
    return new Date().toISOString().split("T")[0];
  });
  const [teamA, setTeamA] = useState("Destroyers FC");
  const [teamB, setTeamB] = useState("Thunderbirds FC");
  const [scoreA, setScoreA] = useState(0);
  const [scoreB, setScoreB] = useState(0);
  
  // Dynamic arrays matching video behaviour
  const [teamAScorers, setTeamAScorers] = useState<string[]>([]);
  const [teamBScorers, setTeamBScorers] = useState<string[]>([]);
  const [teamAAssisters, setTeamAAssisters] = useState<string[]>([]);
  const [teamBAssisters, setTeamBAssisters] = useState<string[]>([]);
  
  // Squad rosters for match involvement (so everyone gets Wins/Losses/Draws)
  const [teamASquad, setTeamASquad] = useState<string[]>([]);
  const [teamBSquad, setTeamBSquad] = useState<string[]>([]);
  
  // Clean sheets and MOTM awards
  const [selectedCleanSheets, setSelectedCleanSheets] = useState<string[]>([]);
  const [motmId, setMotmId] = useState("");

  // Result selectors (interlinked toggles like video)
  const [matchResult, setMatchResult] = useState<"A_WIN" | "DRAW" | "B_WIN">("DRAW");

  // Player Editing State
  const [editingPlayerId, setEditingPlayerId] = useState<string | null>(null);
  const [editPlayerName, setEditPlayerName] = useState("");
  const [editPlayerPositions, setEditPlayerPositions] = useState("");

  // New Player State
  const [newPlayerName, setNewPlayerName] = useState("");
  const [newPlayerPositions, setNewPlayerPositions] = useState("MID");

  // New Challenge Form State
  const [newChallengeTitle, setNewChallengeTitle] = useState("");
  const [newChallengeDesc, setNewChallengeDesc] = useState("");
  const [newChallengeMetric, setNewChallengeMetric] = useState<keyof PlayerStats>("goals");
  const [newChallengeValue, setNewChallengeValue] = useState<number>(5);
  const [newChallengeTargetMatches, setNewChallengeTargetMatches] = useState<string>("");
  const [newChallengeReward, setNewChallengeReward] = useState<number>(5);
  const [newChallengeWeek, setNewChallengeWeek] = useState<number>(1);
  const [challengeToDeleteId, setChallengeToDeleteId] = useState<string | null>(null);
  // --- Iframe-safe deletion and reset confirmations ---
  const [playerToDeleteId, setPlayerToDeleteId] = useState<string | null>(null);
  const [showResetDataConfirm, setShowResetDataConfirm] = useState<boolean>(false);

  // --- Poll Management State ---
  const [newPollTitle, setNewPollTitle] = useState("");
  const [newPollDesc, setNewPollDesc] = useState("");
  const [pollNomineePlayerIds, setPollNomineePlayerIds] = useState<string[]>([]);
  const [customPollOption, setCustomPollOption] = useState("");
  const [customPollOptions, setCustomPollOptions] = useState<string[]>([]);

  const handleCreatePoll = (e: React.FormEvent) => { e.preventDefault(); };
  const handleTogglePollActive = (pollId: string) => {};
  const handleDeletePoll = (pollId: string) => {};
  const handleAddCustomOption = () => {};
  const [pollToDeleteId, setPollToDeleteId] = useState<string | null>(null);
  const [pollToResetId, setPollToResetId] = useState<string | null>(null);

  const handleRemoveCustomOption = (index: number) => {
    setCustomPollOptions(customPollOptions.filter((_, i) => i !== index));
  };

  const handleSaveAccStats = () => {
    const playerObj = players.find((p) => p.id === accSelectedPlayerId);
    if (!playerObj) return;

    const hasChanges = Object.values(accStats).some((val) => typeof val === "number" && val > 0);
    if (!hasChanges) {
      alert("Please enter at least one stat value to accumulate!");
      return;
    }

    const updatedPlayers = players.map((p) => {
      if (p.id === accSelectedPlayerId) {
        const newStats = { ...p.stats };
        Object.keys(accStats).forEach((key) => {
          const k = key as keyof PlayerStats;
          newStats[k] = (newStats[k] || 0) + (accStats[k] || 0);
        });
        return {
          ...p,
          stats: newStats,
        };
      }
      return p;
    });

    onUpdatePlayers(updatedPlayers);

    // Create a match report so that it is captured in match reports tab
    const enteredGoals = accStats.goals;
    const enteredAssists = accStats.assists;
    const newMatch: MatchReport = {
      id: `match-${Date.now()}`,
      date: new Date().toISOString().split("T")[0],
      matchTitle: `Matchday Stats: ${playerObj.name}`,
      teamA: "Destroyers FC",
      teamB: "Matchday Event",
      scoreA: enteredGoals,
      scoreB: 0,
      scorers: enteredGoals > 0 ? [{ playerId: playerObj.id, goals: enteredGoals }] : [],
      assists: enteredAssists > 0 ? [{ playerId: playerObj.id, count: enteredAssists }] : [],
      motm: accStats.motm > 0 ? playerObj.id : "",
      cleanSheets: (accStats.cleanSheetsGK > 0 || accStats.cleanSheetsDef > 0) ? [playerObj.id] : [],
    };
    if (enteredGoals > 0 || enteredAssists > 0 || accStats.motm > 0 || accStats.cleanSheetsGK > 0 || accStats.cleanSheetsDef > 0) {
      onAddMatch(newMatch);
    }

    // Reset accumulator stats
    setAccStats({
      cleanSheetsGK: 0, saves: 0, penaltySaves: 0, goalsConceded: 0,
      tackles: 0, clearances: 0, blocks: 0, cleanSheetsDef: 0,
      chancesCreated: 0, interceptions: 0, keyPasses: 0,
      goals: 0, bigChancesMissed: 0, assists: 0,
      motm: 0, winningGoals: 0, winningPenalties: 0, fairPlay: 0, wins: 0, draws: 0, losses: 0,
      fouls: 0, ownGoals: 0, penaltiesMissed: 0, dissent: 0,
      customBonusPoints: 0, customMinusPoints: 0,
    });

    triggerSuccess(`Successfully saved and added matchday stats to ${playerObj.name}! Standing tables have updated.`);
  };

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === "Road 5") {
      setIsUnlocked(true);
      setPinError(false);
    } else {
      setPinError(true);
      setPin("");
    }
  };

  // Helper to trigger alert success message
  const triggerSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(""), 4000);
  };

  const handleCreateChallenge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChallengeTitle.trim() || !newChallengeDesc.trim()) return;

    const matchesCount = parseInt(newChallengeTargetMatches, 10);

    const newChallenge: WeeklyChallenge = {
      id: `challenge-${Date.now()}`,
      week: newChallengeWeek,
      title: newChallengeTitle.trim(),
      description: newChallengeDesc.trim(),
      targetMetric: newChallengeMetric,
      targetValue: newChallengeValue,
      targetMatches: !isNaN(matchesCount) && matchesCount > 1 ? matchesCount : undefined,
      pointsReward: newChallengeReward,
      completedPlayerIds: [],
    };

    onUpdateChallenges([...challenges, newChallenge]);

    // Reset form
    setNewChallengeTitle("");
    setNewChallengeDesc("");
    setNewChallengeValue(5);
    setNewChallengeTargetMatches("");
    setNewChallengeReward(5);
    triggerSuccess("Weekly challenge successfully created and published!");
  };

  const handleDeleteChallenge = (challengeId: string) => {
    onUpdateChallenges(challenges.filter((c) => c.id !== challengeId));
    triggerSuccess("Weekly challenge removed successfully.");
  };

  // Score setters syncing the dynamic dropdown count & outcome results
  const handleSetScoreA = (val: number) => {
    const clamped = Math.max(0, val);
    setScoreA(clamped);
    
    if (clamped > teamAScorers.length) {
      const diff = clamped - teamAScorers.length;
      setTeamAScorers([...teamAScorers, ...Array(diff).fill("")]);
    } else if (clamped < teamAScorers.length) {
      setTeamAScorers(teamAScorers.slice(0, clamped));
    }

    if (clamped > scoreB) {
      setMatchResult("A_WIN");
    } else if (clamped === scoreB) {
      setMatchResult("DRAW");
    } else {
      setMatchResult("B_WIN");
    }
  };

  const handleSetScoreB = (val: number) => {
    const clamped = Math.max(0, val);
    setScoreB(clamped);
    
    if (clamped > teamBScorers.length) {
      const diff = clamped - teamBScorers.length;
      setTeamBScorers([...teamBScorers, ...Array(diff).fill("")]);
    } else if (clamped < teamBScorers.length) {
      setTeamBScorers(teamBScorers.slice(0, clamped));
    }

    if (scoreA > clamped) {
      setMatchResult("A_WIN");
    } else if (scoreA === clamped) {
      setMatchResult("DRAW");
    } else {
      setMatchResult("B_WIN");
    }
  };

  // Add / cancel scorer slots
  const handleAddAScorerSlot = () => {
    const newScorers = [...teamAScorers, ""];
    setTeamAScorers(newScorers);
    const newScore = newScorers.length;
    setScoreA(newScore);
    if (newScore > scoreB) setMatchResult("A_WIN");
    else if (newScore === scoreB) setMatchResult("DRAW");
    else setMatchResult("B_WIN");
  };

  const handleCancelAScorerSlot = () => {
    if (teamAScorers.length === 0) return;
    const newScorers = teamAScorers.slice(0, -1);
    setTeamAScorers(newScorers);
    const newScore = newScorers.length;
    setScoreA(newScore);
    if (newScore > scoreB) setMatchResult("A_WIN");
    else if (newScore === scoreB) setMatchResult("DRAW");
    else setMatchResult("B_WIN");
  };

  const handleAddBScorerSlot = () => {
    const newScorers = [...teamBScorers, ""];
    setTeamBScorers(newScorers);
    const newScore = newScorers.length;
    setScoreB(newScore);
    if (scoreA > newScore) setMatchResult("A_WIN");
    else if (scoreA === newScore) setMatchResult("DRAW");
    else setMatchResult("B_WIN");
  };

  const handleCancelBScorerSlot = () => {
    if (teamBScorers.length === 0) return;
    const newScorers = teamBScorers.slice(0, -1);
    setTeamBScorers(newScorers);
    const newScore = newScorers.length;
    setScoreB(newScore);
    if (scoreA > newScore) setMatchResult("A_WIN");
    else if (scoreA === newScore) setMatchResult("DRAW");
    else setMatchResult("B_WIN");
  };

  // Assists slots helpers
  const handleAddAAssistSlot = () => {
    setTeamAAssisters([...teamAAssisters, ""]);
  };
  const handleCancelAAssistSlot = () => {
    if (teamAAssisters.length === 0) return;
    setTeamAAssisters(teamAAssisters.slice(0, -1));
  };
  const handleAddBAssistSlot = () => {
    setTeamBAssisters([...teamBAssisters, ""]);
  };
  const handleCancelBAssistSlot = () => {
    if (teamBAssisters.length === 0) return;
    setTeamBAssisters(teamBAssisters.slice(0, -1));
  };

  // Outcome selectors interlinking with scorelines
  const handleSelectResult = (winner: "A_WIN" | "DRAW" | "B_WIN") => {
    setMatchResult(winner);
    if (winner === "A_WIN") {
      if (scoreA <= scoreB) {
        const newScoreA = scoreB > 0 ? scoreB + 1 : 1;
        setScoreA(newScoreA);
        setTeamAScorers([...teamAScorers, ...Array(newScoreA - teamAScorers.length).fill("")]);
      }
    } else if (winner === "DRAW") {
      if (scoreA !== scoreB) {
        const maxScore = Math.max(scoreA, scoreB);
        setScoreA(maxScore);
        setScoreB(maxScore);
        setTeamAScorers([...teamAScorers, ...Array(maxScore - teamAScorers.length).fill("")]);
        setTeamBScorers([...teamBScorers, ...Array(maxScore - teamBScorers.length).fill("")]);
      }
    } else if (winner === "B_WIN") {
      if (scoreB <= scoreA) {
        const newScoreB = scoreA > 0 ? scoreA + 1 : 1;
        setScoreB(newScoreB);
        setTeamBScorers([...teamBScorers, ...Array(newScoreB - teamBScorers.length).fill("")]);
      }
    }
  };

  const handleToggleSquadA = (pId: string) => {
    if (teamASquad.includes(pId)) {
      setTeamASquad(teamASquad.filter(id => id !== pId));
    } else {
      setTeamASquad([...teamASquad, pId]);
      setTeamBSquad(teamBSquad.filter(id => id !== pId));
    }
  };

  const handleToggleSquadB = (pId: string) => {
    if (teamBSquad.includes(pId)) {
      setTeamBSquad(teamBSquad.filter(id => id !== pId));
    } else {
      setTeamBSquad([...teamBSquad, pId]);
      setTeamASquad(teamASquad.filter(id => id !== pId));
    }
  };

  // Handle filing the Match Report
  const handleFileMatch = (e: React.FormEvent) => {
    e.preventDefault();

    // Group scorers to match the scorers format `{ playerId: string; goals: number }[]`
    const scorersMap: Record<string, number> = {};
    teamAScorers.forEach(id => {
      if (id) scorersMap[id] = (scorersMap[id] || 0) + 1;
    });
    teamBScorers.forEach(id => {
      if (id) scorersMap[id] = (scorersMap[id] || 0) + 1;
    });
    const scorersArray = Object.entries(scorersMap).map(([playerId, goals]) => ({
      playerId,
      goals,
    }));

    // Group assists to match `{ playerId: string; count: number }[]`
    const assistsMap: Record<string, number> = {};
    teamAAssisters.forEach(id => {
      if (id) assistsMap[id] = (assistsMap[id] || 0) + 1;
    });
    teamBAssisters.forEach(id => {
      if (id) assistsMap[id] = (assistsMap[id] || 0) + 1;
    });
    const assistsArray = Object.entries(assistsMap).map(([playerId, count]) => ({
      playerId,
      count,
    }));

    // 1. Create Match Report Object
    const newMatch: MatchReport = {
      id: `match-${Date.now()}`,
      date: matchDate,
      matchTitle: matchTitle.trim() || `Matchday ${matches.length + 1} Report`,
      teamA,
      teamB,
      scoreA,
      scoreB,
      scorers: scorersArray,
      assists: assistsArray,
      motm: motmId,
      cleanSheets: selectedCleanSheets,
      teamASquad,
      teamBSquad,
    };

    // 2. Automatically update affected player stats
    const updatedPlayers = players.map((player) => {
      const stats = { ...player.stats };

      const inSquadA = teamASquad.includes(player.id);
      const inSquadB = teamBSquad.includes(player.id);

      if (inSquadA) {
        if (matchResult === "A_WIN") {
          stats.wins = (stats.wins || 0) + 1;
        } else if (matchResult === "DRAW") {
          stats.draws = (stats.draws || 0) + 1;
        } else {
          stats.losses = (stats.losses || 0) + 1;
        }
      } else if (inSquadB) {
        if (matchResult === "B_WIN") {
          stats.wins = (stats.wins || 0) + 1;
        } else if (matchResult === "DRAW") {
          stats.draws = (stats.draws || 0) + 1;
        } else {
          stats.losses = (stats.losses || 0) + 1;
        }
      }

      // Add Scorer goals
      const scorerGoals = scorersMap[player.id] || 0;
      if (scorerGoals > 0) {
        stats.goals = (stats.goals || 0) + scorerGoals;
        const teamWon = (inSquadA && matchResult === "A_WIN") || (inSquadB && matchResult === "B_WIN");
        if (teamWon) {
          stats.winningGoals = (stats.winningGoals || 0) + 1;
        }
      }

      // Add Assists
      const playerAssists = assistsMap[player.id] || 0;
      if (playerAssists > 0) {
        stats.assists = (stats.assists || 0) + playerAssists;
      }

      // Add Clean sheets (Both GK and Defenders)
      if (selectedCleanSheets.includes(player.id)) {
        if (player.positions.includes("GK")) {
          stats.cleanSheetsGK = (stats.cleanSheetsGK || 0) + 1;
        } else {
          stats.cleanSheetsDef = (stats.cleanSheetsDef || 0) + 1;
        }
      }

      // Add MOTM
      if (motmId === player.id) {
        stats.motm = (stats.motm || 0) + 1;
      }

      return {
        ...player,
        stats,
      };
    });

    onAddMatch(newMatch);
    onUpdatePlayers(updatedPlayers);

    // Reset Match state
    setTeamAScorers([]);
    setTeamBScorers([]);
    setTeamAAssisters([]);
    setTeamBAssisters([]);
    setTeamASquad([]);
    setTeamBSquad([]);
    setSelectedCleanSheets([]);
    setMotmId("");
    setScoreA(0);
    setScoreB(0);
    setMatchResult("DRAW");
    triggerSuccess("Match report successfully saved! Player standings and leaderboards updated in real-time.");
  };

  // Update Individual player stats manual edit
  const handleSavePlayerEdit = (playerId: string, updatedStats: typeof players[0]["stats"]) => {
    const updated = players.map((p) => {
      if (p.id === playerId) {
        return {
          ...p,
          name: editPlayerName,
          positions: p.positions || [],
          stats: updatedStats,
        };
      }
      return p;
    });
    onUpdatePlayers(updated);
    setEditingPlayerId(null);
    triggerSuccess(`Player ${editPlayerName} profile and stats manually updated!`);
  };

  // Create new Player
  const handleCreatePlayer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlayerName.trim()) return;

    const newId = newPlayerName.toLowerCase().replace(/\s+/g, "-");
    if (players.some((p) => p.id === newId)) {
      alert("A player with this name already exists!");
      return;
    }

    const newPlayer: Player = {
      id: newId,
      name: newPlayerName,
      positions: [],
      avatarColor: "from-slate-500 to-indigo-600",
      stats: {
        cleanSheetsGK: 0, saves: 0, penaltySaves: 0, goalsConceded: 0,
        tackles: 0, clearances: 0, blocks: 0, cleanSheetsDef: 0,
        chancesCreated: 0, interceptions: 0, keyPasses: 0,
        goals: 0, bigChancesMissed: 0, assists: 0,
        motm: 0, winningGoals: 0, winningPenalties: 0, fairPlay: 0, wins: 0, draws: 0, losses: 0,
        fouls: 0, ownGoals: 0, penaltiesMissed: 0, dissent: 0,
        customBonusPoints: 0, customMinusPoints: 0,
      },
      totalPoints: 0,
      ppm: 0,
      rank: 0,
    };

    onUpdatePlayers([...players, newPlayer]);
    setNewPlayerName("");
    triggerSuccess(`Player ${newPlayer.name} has entered the championship!`);
  };

  // Delete Player
  const handleDeletePlayer = (id: string) => {
    const filtered = players.filter((p) => p.id !== id);
    onUpdatePlayers(filtered);
    triggerSuccess("Player removed successfully from current roster.");
  };

  if (!isUnlocked) {
    return (
      <div className="flex items-center justify-center py-16 animate-fade-in">
        <div className="w-full max-w-md p-8 rounded-2xl border border-slate-800 bg-[#0d1425]/50 backdrop-blur-md shadow-2xl text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-teal-500/10 border border-teal-500/25 flex items-center justify-center mx-auto text-teal-400">
            <Lock className="w-8 h-8 animate-pulse" />
          </div>

          <div className="space-y-1">
            <h3 className="font-display font-bold text-xl text-slate-100">Unlock Administrator Controls</h3>
            <p className="text-xs text-slate-400">
              Only authorized coordinators can file match reports and change point rules.
            </p>
          </div>

          <form onSubmit={handleUnlock} className="space-y-4">
            <div>
              <input
                type="password"
                placeholder="Enter Admin Security PIN"
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value);
                  setPinError(false);
                }}
                className={`w-full h-11 px-4 bg-slate-950/80 border text-center font-mono rounded-xl text-gray-100 tracking-widest focus:outline-none focus:ring-2 focus:ring-teal-500/50 ${
                  pinError ? "border-red-500/50 text-red-400 focus:ring-red-500/50" : "border-slate-800"
                }`}
                required
              />
              {pinError && (
                <span className="text-[11px] text-red-400 font-mono block mt-1.5">
                  Incorrect Security PIN. Please try again.
                </span>
              )}
            </div>

            <button
              type="submit"
              className="w-full h-11 bg-teal-500 hover:bg-teal-600 font-display font-semibold text-sm text-white rounded-xl shadow-lg shadow-teal-500/10 active:scale-[0.98] transition-all"
            >
              Unlock Terminal
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Admin Header banner */}
      <div className="p-5 rounded-2xl border border-teal-500/25 bg-teal-500/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-teal-500/10 border border-teal-500/20 rounded-xl text-teal-400">
            <Unlock className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display font-bold text-slate-100">Administrator Console Enabled</h3>
            <span className="text-[10px] font-mono text-teal-400 font-semibold block mt-0.5 uppercase tracking-wider">
              Secure Coordinator Privileges
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleSaveAll}
            disabled={isSaving}
            className={`px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl flex items-center gap-2 transition-all cursor-pointer ${isSaving ? 'opacity-50' : ''}`}
          >
            {isSaving ? "Saving..." : "Save All Updates"}
          </button>
          <button
            onClick={() => {
              setIsUnlocked(false);
              setPin("");
            }}
            className="px-3 py-1.5 bg-slate-900 border border-slate-800 text-xs font-mono text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            Lock Session
          </button>
        </div>
      </div>

      {/* Success Banner Alert */}
      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-xs font-mono flex items-center gap-2.5 animate-bounce">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Sub Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
        <button
          onClick={() => setActiveSubTab("accumulate")}
          className={`px-4 py-2 rounded-xl text-xs font-semibold font-display transition-all cursor-pointer ${
            activeSubTab === "accumulate"
              ? "bg-teal-500 text-slate-950"
              : "bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200"
          }`}
        >
          <Plus className="w-3.5 h-3.5 inline mr-1.5" />
          Add Matchday Stats
        </button>
        <button
          onClick={() => setActiveSubTab("report")}
          className={`px-4 py-2 rounded-xl text-xs font-semibold font-display transition-all cursor-pointer ${
            activeSubTab === "report"
              ? "bg-teal-500 text-slate-950"
              : "bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200"
          }`}
        >
          <FileSpreadsheet className="w-3.5 h-3.5 inline mr-1.5" />
          File Match Report
        </button>
        <button
          onClick={() => setActiveSubTab("challenges")}
          className={`px-4 py-2 rounded-xl text-xs font-semibold font-display transition-all cursor-pointer ${
            activeSubTab === "challenges"
              ? "bg-teal-500 text-slate-950"
              : "bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200"
          }`}
        >
          <Award className="w-3.5 h-3.5 inline mr-1.5" />
          Weekly Challenges
        </button>
        <button
          onClick={() => setActiveSubTab("players")}
          className={`px-4 py-2 rounded-xl text-xs font-semibold font-display transition-all cursor-pointer ${
            activeSubTab === "players"
              ? "bg-teal-500 text-slate-950"
              : "bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200"
          }`}
        >
          <Users className="w-3.5 h-3.5 inline mr-1.5" />
          Manage Players
        </button>
        <button
          onClick={() => setActiveSubTab("rules")}
          className={`px-4 py-2 rounded-xl text-xs font-semibold font-display transition-all cursor-pointer ${
            activeSubTab === "rules"
              ? "bg-teal-500 text-slate-950"
              : "bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200"
          }`}
        >
          <Settings className="w-3.5 h-3.5 inline mr-1.5" />
          Point Calculations
        </button>
        {showResetDataConfirm ? (
          <div className="ml-auto flex items-center gap-1.5 bg-red-950/20 border border-red-500/30 p-1 rounded-xl">
            <span className="text-[10px] font-mono font-bold text-red-400 px-2">Reset ALL stats to 0?</span>
            <button
              onClick={() => {
                onResetData();
                setShowResetDataConfirm(false);
                triggerSuccess("Database successfully reset! All player scores are now 0.");
              }}
              className="px-2.5 py-1 bg-red-600 hover:bg-red-500 text-[10px] font-mono font-bold text-white rounded-lg transition-all cursor-pointer"
            >
              Confirm
            </button>
            <button
              onClick={() => setShowResetDataConfirm(false)}
              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-[10px] font-mono font-bold text-slate-300 rounded-lg transition-all cursor-pointer"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            onClick={() => setShowResetDataConfirm(true)}
            className="ml-auto px-4 py-2 bg-red-500/10 hover:bg-red-500/15 border border-red-500/25 text-red-400 rounded-xl text-xs font-semibold font-display flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Defaults
          </button>
        )}
      </div>

      {/* RENDER ACTIVE ADMINISTRATIVE TASK */}

      {/* 0. DIRECT STATS ACCUMULATOR FORM */}
      {activeSubTab === "accumulate" && (
        <div className="space-y-6">
          <div className="bg-[#0b1222]/90 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-5">
            <div>
              <h3 className="font-display font-extrabold text-base text-teal-400 flex items-center gap-2">
                <Plus className="w-5 h-5 text-teal-400" />
                Add Matchday Stats (Direct Accumulator)
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Select a player and enter today's performance stats. These stats will be <span className="font-bold text-emerald-400">added</span> to their current championship totals.
              </p>
            </div>

            {/* Form */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
              
              {/* Left Column: Player Selection */}
              <div className="lg:col-span-4 space-y-3">
                <label className="block text-[11px] font-mono text-slate-400 uppercase tracking-wider">
                  Select Player
                </label>
                <div className="grid grid-cols-1 gap-2 max-h-[450px] overflow-y-auto pr-1">
                  {players.map((p) => {
                    const isSelected = p.id === accSelectedPlayerId;
                    return (
                      <button
                        type="button"
                        key={p.id}
                        onClick={() => setAccSelectedPlayerId(p.id)}
                        className={`flex items-center gap-3 p-3 rounded-xl border text-xs font-semibold text-left transition-all cursor-pointer ${
                          isSelected
                            ? "bg-teal-500/10 border-teal-500 text-teal-300 ring-1 ring-teal-500/30"
                            : "bg-[#0b1120]/40 border-slate-900 text-slate-400 hover:border-slate-800 hover:text-slate-200"
                        }`}
                      >
                        <span className={`w-6 h-6 rounded flex items-center justify-center font-black text-[10px] bg-gradient-to-br ${p.avatarColor} text-white`}>
                          {p.name.substring(0, 2).toUpperCase()}
                        </span>
                        <div className="truncate flex-1">
                          <span className="block font-bold text-slate-200 text-xs truncate">{p.name}</span>
                          <span className="text-[10px] font-mono text-slate-500 block leading-tight">
                            Pts: <span className="text-emerald-400 font-bold">{p.totalPoints}</span> • 
                            Matches: <span className="text-slate-300 font-semibold">{((p.stats.wins || 0) + (p.stats.draws || 0) + (p.stats.losses || 0))}</span> • 
                            PPM: <span className="text-teal-400 font-bold">{p.ppm !== undefined ? p.ppm.toFixed(2) : "0.00"}</span>
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Stats Input Grid */}
              <div className="lg:col-span-8 space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                  {[
                    { label: "Goals Scored", key: "goals", color: "text-rose-400" },
                    { label: "Goal Assists", key: "assists", color: "text-violet-400" },
                    { label: "Tackles Won", key: "tackles", color: "text-blue-400" },
                    { label: "Saves Made", key: "saves", color: "text-yellow-400" },
                    { label: "Blocks Made", key: "blocks", color: "text-sky-400" },
                    { label: "Clean Sheets (DF)", key: "cleanSheetsDef", color: "text-emerald-400" },
                    { label: "Clean Sheets (GK)", key: "cleanSheetsGK", color: "text-amber-400" },
                    { label: "MOTM Award", key: "motm", color: "text-teal-400" },
                    { label: "Team Wins", key: "wins", color: "text-emerald-500" },
                    { label: "Team Draws", key: "draws", color: "text-slate-300" },
                    { label: "Team Losses", key: "losses", color: "text-slate-500" },
                    { label: "Fouls Committed", key: "fouls", color: "text-red-400" },
                    { label: "Own Goals", key: "ownGoals", color: "text-red-500" },
                    { label: "Penalties Missed", key: "penaltiesMissed", color: "text-red-500" },
                    { label: "Dissent / Cards", key: "dissent", color: "text-red-500" },
                    { label: "Bonus Points", key: "customBonusPoints", color: "text-emerald-400" },
                    { label: "Minus Points", key: "customMinusPoints", color: "text-rose-400" },
                  ].map((item) => {
                    const statKey = item.key as keyof PlayerStats;
                    const val = accStats[statKey] || 0;
                    const currentPlayer = players.find(p => p.id === accSelectedPlayerId);
                    const currentVal = currentPlayer ? (currentPlayer.stats[statKey] || 0) : 0;
                    const newVal = currentVal + val;

                    return (
                      <div key={item.key} className="bg-slate-900/40 p-3 rounded-xl border border-slate-900 flex flex-col justify-between hover:border-slate-800 transition-all">
                        <span className="text-[10px] font-mono text-slate-400 block tracking-tight leading-tight uppercase">
                          {item.label}
                        </span>

                        <div className="flex items-center justify-between mt-2">
                          <input
                            type="number"
                            min="0"
                            value={val === 0 ? "" : val}
                            placeholder="0"
                            onChange={(e) => {
                              const v = Math.max(0, parseInt(e.target.value) || 0);
                              setAccStats(prev => ({ ...prev, [statKey]: v }));
                            }}
                            className={`w-12 h-8 bg-slate-950 border border-slate-800 rounded text-center text-xs font-bold font-mono focus:outline-none focus:border-teal-500 ${item.color}`}
                          />

                          <div className="flex gap-1">
                            <button
                              type="button"
                              onClick={() => setAccStats(prev => ({ ...prev, [statKey]: Math.max(0, (prev[statKey] || 0) - 1) }))}
                              className="p-1 text-slate-500 hover:text-red-400 rounded-full hover:bg-slate-800 transition-all cursor-pointer"
                            >
                              <MinusCircle className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setAccStats(prev => ({ ...prev, [statKey]: (prev[statKey] || 0) + 1 }))}
                              className="p-1 text-slate-500 hover:text-emerald-400 rounded-full hover:bg-slate-800 transition-all cursor-pointer"
                            >
                              <PlusCircle className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {/* Live preview */}
                        <span className="text-[9px] font-mono text-slate-500 mt-1.5 block">
                          Current: {currentVal} → <span className={val > 0 ? "text-emerald-400 font-bold" : ""}>{newVal}</span>
                        </span>
                      </div>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={handleSaveAccStats}
                  className="w-full h-11 bg-teal-500 hover:bg-teal-600 text-slate-950 font-display font-extrabold rounded-xl text-xs sm:text-sm tracking-wide transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-teal-500/10 active:scale-[0.98] mt-4"
                >
                  <Save className="w-4 h-4 text-slate-950" />
                  Save & Accumulate to {players.find(p => p.id === accSelectedPlayerId)?.name || "Player"}'s Totals
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* 1. FILE MATCH REPORT FORM */}
      {activeSubTab === "report" && (
        <form onSubmit={handleFileMatch} className="space-y-6 animate-fade-in" id="file-match-report-form">
          
          {/* Match Details Config & Title */}
          <div className="bg-[#0b1222]/90 border border-slate-800/80 p-5 rounded-2xl flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="w-full md:w-auto">
              <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1">Match Title</label>
              <input
                type="text"
                value={matchTitle}
                onChange={(e) => setMatchTitle(e.target.value)}
                className="w-full md:w-64 h-9 px-3 bg-[#11192b] border border-slate-800 rounded-xl text-xs text-gray-200 focus:outline-none focus:ring-1 focus:ring-teal-500"
                placeholder="e.g. Matchday 4 Championship"
                required
              />
            </div>
            
            <div className="w-full md:w-auto flex items-center gap-4">
              <div className="w-full md:w-auto">
                <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1 text-right md:text-left">Match Date</label>
                <input
                  type="date"
                  value={matchDate}
                  onChange={(e) => setMatchDate(e.target.value)}
                  className="w-full h-9 px-3 bg-[#11192b] border border-slate-800 rounded-xl text-xs text-gray-200 focus:outline-none focus:ring-1 focus:ring-teal-500 text-center font-mono"
                  required
                />
              </div>
            </div>
          </div>

          {/* MAIN MATCH BOX GRID (MATCH #1 Layout) */}
          <div className="bg-[#0b1222]/95 border border-slate-800/80 rounded-2xl overflow-hidden shadow-2xl relative">
            {/* Header: Match Index Badge */}
            <div className="border-b border-slate-800/60 bg-[#0c1425]/70 px-6 py-4 flex items-center justify-between">
              <span className="font-display font-extrabold text-sm text-slate-200 tracking-wider">
                MATCH #{matches.length + 1}
              </span>
              <span className="text-[10px] font-mono text-teal-400 uppercase tracking-widest bg-teal-500/10 px-2.5 py-1 rounded-md border border-teal-500/20">
                Live Coordinator Terminal
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-800/80">
              
              {/* --- TEAM A COLUMN --- */}
              <div className="p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono font-bold text-teal-400 uppercase tracking-widest block">Team A</span>
                    <input
                      type="text"
                      value={teamA}
                      onChange={(e) => setTeamA(e.target.value)}
                      className="font-display font-black text-xl text-slate-100 bg-transparent border-b border-dashed border-slate-750 focus:border-teal-500 focus:outline-none py-0.5 leading-none w-52"
                    />
                  </div>

                  {/* Score input with minus/plus buttons */}
                  <div className="text-right">
                    <span className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1">Score Scored</span>
                    <div className="flex items-center gap-1.5 justify-end">
                      <button
                        type="button"
                        onClick={() => handleSetScoreA(scoreA - 1)}
                        className="w-7 h-7 bg-slate-900 border border-slate-800 text-slate-400 hover:text-red-400 rounded-lg flex items-center justify-center font-bold text-xs cursor-pointer hover:border-slate-700 transition-all"
                      >
                        -
                      </button>
                      <input
                        type="number"
                        min="0"
                        value={scoreA}
                        onChange={(e) => handleSetScoreA(parseInt(e.target.value) || 0)}
                        className="w-12 h-7 bg-slate-950 border border-slate-800 text-slate-100 font-mono font-black text-center text-sm rounded-lg focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleSetScoreA(scoreA + 1)}
                        className="w-7 h-7 bg-slate-900 border border-slate-800 text-slate-400 hover:text-emerald-400 rounded-lg flex items-center justify-center font-bold text-xs cursor-pointer hover:border-slate-700 transition-all"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                {/* Squad Lineup Selector (Disjoint selection) */}
                <div className="space-y-2 pt-2 border-t border-slate-800/40">
                  <span className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider">Select Team A Lineup (Squad)</span>
                  <div className="flex flex-wrap gap-1.5 max-h-[110px] overflow-y-auto pr-1 no-scrollbar">
                    {players.map((p) => {
                      const isSelected = teamASquad.includes(p.id);
                      const isOtherTeam = teamBSquad.includes(p.id);
                      return (
                        <button
                          type="button"
                          key={p.id}
                          disabled={isOtherTeam}
                          onClick={() => handleToggleSquadA(p.id)}
                          className={`px-2.5 py-1 text-[11px] font-medium font-display rounded-lg border transition-all ${
                            isSelected
                              ? "bg-teal-500/10 border-teal-500 text-teal-300"
                              : isOtherTeam
                              ? "opacity-20 border-slate-900 bg-slate-950 text-slate-600 cursor-not-allowed"
                              : "bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200 cursor-pointer"
                          }`}
                        >
                          {p.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Goals Scored Slots Section */}
                <div className="space-y-3 pt-2 border-t border-slate-800/40">
                  <span className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider">Goals Scored</span>
                  {teamAScorers.length === 0 ? (
                    <div className="text-[11px] font-mono text-slate-500 italic py-1">No goals/scorers logged for Team A.</div>
                  ) : (
                    <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                      {teamAScorers.map((selectedId, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <span className="text-[10px] font-mono text-slate-500 w-4">{idx + 1}.</span>
                          <select
                            value={selectedId}
                            onChange={(e) => {
                              const newList = [...teamAScorers];
                              newList[idx] = e.target.value;
                              setTeamAScorers(newList);
                            }}
                            className="flex-1 h-8 px-2 bg-[#11192b] border border-slate-850 rounded-lg text-xs text-gray-200 focus:outline-none"
                            required
                          >
                            <option value="">-- Select Scorer --</option>
                            {players.map((p) => (
                              <option key={p.id} value={p.id}>{p.name}</option>
                            ))}
                          </select>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add / Cancel slot buttons */}
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleAddAScorerSlot}
                      className="px-3 py-1.5 bg-teal-500/10 hover:bg-teal-500/15 border border-teal-500/25 text-teal-400 rounded-lg text-[10px] font-semibold uppercase tracking-wider cursor-pointer flex items-center gap-1 transition-all"
                    >
                      + Add slot
                    </button>
                    <button
                      type="button"
                      onClick={handleCancelAScorerSlot}
                      className="px-3 py-1.5 bg-red-500/10 hover:bg-red-500/15 border border-red-500/25 text-red-400 rounded-lg text-[10px] font-semibold uppercase tracking-wider cursor-pointer flex items-center gap-1 transition-all"
                    >
                      - Cancel slot
                    </button>
                  </div>
                </div>



                {/* Result Section */}
                <div className="space-y-2 pt-4 border-t border-slate-800/40">
                  <span className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider">Result</span>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => handleSelectResult("A_WIN")}
                      className={`h-9 rounded-xl font-display font-extrabold text-[10px] tracking-wider uppercase transition-all cursor-pointer border ${
                        matchResult === "A_WIN"
                          ? "bg-emerald-500/20 border-emerald-500 text-emerald-400 shadow-lg shadow-emerald-500/5"
                          : "bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700"
                      }`}
                    >
                      WIN
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectResult("DRAW")}
                      className={`h-9 rounded-xl font-display font-extrabold text-[10px] tracking-wider uppercase transition-all cursor-pointer border ${
                        matchResult === "DRAW"
                          ? "bg-amber-500/20 border-amber-500 text-amber-400 shadow-lg shadow-amber-500/5"
                          : "bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700"
                      }`}
                    >
                      DRAW
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectResult("B_WIN")}
                      className={`h-9 rounded-xl font-display font-extrabold text-[10px] tracking-wider uppercase transition-all cursor-pointer border ${
                        matchResult === "B_WIN"
                          ? "bg-rose-500/20 border-rose-500 text-rose-400 shadow-lg shadow-rose-500/5"
                          : "bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700"
                      }`}
                    >
                      LOSE
                    </button>
                  </div>
                </div>

              </div>

              {/* --- TEAM B COLUMN --- */}
              <div className="p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono font-bold text-violet-400 uppercase tracking-widest block">Team B</span>
                    <input
                      type="text"
                      value={teamB}
                      onChange={(e) => setTeamB(e.target.value)}
                      className="font-display font-black text-xl text-slate-100 bg-transparent border-b border-dashed border-slate-750 focus:border-violet-500 focus:outline-none py-0.5 leading-none w-52"
                    />
                  </div>

                  {/* Score input with minus/plus buttons */}
                  <div className="text-right">
                    <span className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1">Score Scored</span>
                    <div className="flex items-center gap-1.5 justify-end">
                      <button
                        type="button"
                        onClick={() => handleSetScoreB(scoreB - 1)}
                        className="w-7 h-7 bg-slate-900 border border-slate-800 text-slate-400 hover:text-red-400 rounded-lg flex items-center justify-center font-bold text-xs cursor-pointer hover:border-slate-700 transition-all"
                      >
                        -
                      </button>
                      <input
                        type="number"
                        min="0"
                        value={scoreB}
                        onChange={(e) => handleSetScoreB(parseInt(e.target.value) || 0)}
                        className="w-12 h-7 bg-slate-950 border border-slate-800 text-slate-100 font-mono font-black text-center text-sm rounded-lg focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleSetScoreB(scoreB + 1)}
                        className="w-7 h-7 bg-slate-900 border border-slate-800 text-slate-400 hover:text-emerald-400 rounded-lg flex items-center justify-center font-bold text-xs cursor-pointer hover:border-slate-700 transition-all"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                {/* Squad Lineup Selector (Disjoint selection) */}
                <div className="space-y-2 pt-2 border-t border-slate-800/40">
                  <span className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider">Select Team B Lineup (Squad)</span>
                  <div className="flex flex-wrap gap-1.5 max-h-[110px] overflow-y-auto pr-1 no-scrollbar">
                    {players.map((p) => {
                      const isSelected = teamBSquad.includes(p.id);
                      const isOtherTeam = teamASquad.includes(p.id);
                      return (
                        <button
                          type="button"
                          key={p.id}
                          disabled={isOtherTeam}
                          onClick={() => handleToggleSquadB(p.id)}
                          className={`px-2.5 py-1 text-[11px] font-medium font-display rounded-lg border transition-all ${
                            isSelected
                              ? "bg-violet-500/10 border-violet-500 text-violet-300"
                              : isOtherTeam
                              ? "opacity-20 border-slate-900 bg-slate-950 text-slate-600 cursor-not-allowed"
                              : "bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200 cursor-pointer"
                          }`}
                        >
                          {p.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Goals Scored Slots Section */}
                <div className="space-y-3 pt-2 border-t border-slate-800/40">
                  <span className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider">Goals Scored</span>
                  {teamBScorers.length === 0 ? (
                    <div className="text-[11px] font-mono text-slate-500 italic py-1">No goals/scorers logged for Team B.</div>
                  ) : (
                    <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                      {teamBScorers.map((selectedId, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <span className="text-[10px] font-mono text-slate-500 w-4">{idx + 1}.</span>
                          <select
                            value={selectedId}
                            onChange={(e) => {
                              const newList = [...teamBScorers];
                              newList[idx] = e.target.value;
                              setTeamBScorers(newList);
                            }}
                            className="flex-1 h-8 px-2 bg-[#11192b] border border-slate-850 rounded-lg text-xs text-gray-200 focus:outline-none"
                            required
                          >
                            <option value="">-- Select Scorer --</option>
                            {players.map((p) => (
                              <option key={p.id} value={p.id}>{p.name}</option>
                            ))}
                          </select>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add / Cancel slot buttons */}
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleAddBScorerSlot}
                      className="px-3 py-1.5 bg-violet-500/10 hover:bg-violet-500/15 border border-violet-500/25 text-violet-400 rounded-lg text-[10px] font-semibold uppercase tracking-wider cursor-pointer flex items-center gap-1 transition-all"
                    >
                      + Add slot
                    </button>
                    <button
                      type="button"
                      onClick={handleCancelBScorerSlot}
                      className="px-3 py-1.5 bg-red-500/10 hover:bg-red-500/15 border border-red-500/25 text-red-400 rounded-lg text-[10px] font-semibold uppercase tracking-wider cursor-pointer flex items-center gap-1 transition-all"
                    >
                      - Cancel slot
                    </button>
                  </div>
                </div>



                {/* Result Section */}
                <div className="space-y-2 pt-4 border-t border-slate-800/40">
                  <span className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider">Result</span>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => handleSelectResult("B_WIN")}
                      className={`h-9 rounded-xl font-display font-extrabold text-[10px] tracking-wider uppercase transition-all cursor-pointer border ${
                        matchResult === "B_WIN"
                          ? "bg-emerald-500/20 border-emerald-500 text-emerald-400 shadow-lg shadow-emerald-500/5"
                          : "bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700"
                      }`}
                    >
                      WIN
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectResult("DRAW")}
                      className={`h-9 rounded-xl font-display font-extrabold text-[10px] tracking-wider uppercase transition-all cursor-pointer border ${
                        matchResult === "DRAW"
                          ? "bg-amber-500/20 border-amber-500 text-amber-400 shadow-lg shadow-amber-500/5"
                          : "bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700"
                      }`}
                    >
                      DRAW
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectResult("A_WIN")}
                      className={`h-9 rounded-xl font-display font-extrabold text-[10px] tracking-wider uppercase transition-all cursor-pointer border ${
                        matchResult === "A_WIN"
                          ? "bg-rose-500/20 border-rose-500 text-rose-400 shadow-lg shadow-rose-500/5"
                          : "bg-[#0b1120]/40 border-slate-850 text-slate-400 hover:border-slate-750"
                      }`}
                    >
                      LOSE
                    </button>
                  </div>
                </div>

              </div>
              
            </div>

            {/* --- CENTRAL/BOTTOM EXTRAS SECTION (MOTM AWARD) --- */}
            <div className="bg-[#0a1122]/40 border-t border-slate-800 p-6">
              
              {/* 1. Man Of The Match Award Picker */}
              <div className="space-y-2.5 max-w-md mx-auto">
                <h4 className="text-xs font-mono font-bold text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
                  <Trophy className="w-4 h-4 text-amber-500" />
                  Man Of The Match (MOTM Award)
                </h4>
                <p className="text-[10px] text-slate-400 font-sans">
                  The chosen Matchday MVP earns +5 points on the monthly championship tables.
                </p>
                <select
                  value={motmId}
                  onChange={(e) => setMotmId(e.target.value)}
                  className="w-full h-10 px-3 bg-[#11192b] border border-slate-800 rounded-xl text-xs text-gray-200 focus:outline-none focus:ring-1 focus:ring-teal-500"
                >
                  <option value="">-- Choose Matchday MVP --</option>
                  {players.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

            </div>

            {/* Save and Cancel actions inside card footer */}
            <div className="bg-[#070c18] border-t border-slate-800/60 px-6 py-4 flex flex-col sm:flex-row gap-3 justify-end items-center">
              <button
                type="button"
                onClick={() => {
                  setTeamAScorers([]);
                  setTeamBScorers([]);
                  setTeamAAssisters([]);
                  setTeamBAssisters([]);
                  setTeamASquad([]);
                  setTeamBSquad([]);
                  setSelectedCleanSheets([]);
                  setMotmId("");
                  setScoreA(0);
                  setScoreB(0);
                  setMatchResult("DRAW");
                  triggerSuccess("Match report draft successfully cleared!");
                }}
                className="w-full sm:w-auto px-5 py-2.5 bg-red-500/10 hover:bg-red-500/15 border border-red-500/20 text-red-400 rounded-xl text-xs font-semibold font-display tracking-wider transition-all cursor-pointer text-center"
              >
                Delete Match Draft
              </button>
              <button
                type="submit"
                className="w-full sm:w-auto px-6 py-2.5 bg-teal-500 hover:bg-teal-600 text-[#060a13] font-display font-extrabold rounded-xl text-xs uppercase tracking-widest shadow-lg shadow-teal-500/15 flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-[0.98]"
              >
                <Save className="w-3.5 h-3.5" />
                Save Match
              </button>
            </div>

          </div>

        </form>
      )}

      {/* 2. MANAGE PLAYERS SUBTAB */}
      {activeSubTab === "players" && (
        <div className="space-y-6">
          {/* Create Player */}
          <form onSubmit={handleCreatePlayer} className="p-6 rounded-2xl border border-slate-800 bg-[#0d1425]/40 flex gap-4 items-end">
            <div className="flex-1">
              <label className="block text-[11px] font-mono text-slate-400 uppercase mb-1">Enter Player Name</label>
              <input
                type="text"
                placeholder="e.g. Shakib"
                value={newPlayerName}
                onChange={(e) => setNewPlayerName(e.target.value)}
                className="w-full h-10 px-3 bg-[#11192b] border border-slate-800 rounded-xl text-xs text-gray-200 focus:outline-none"
                required
              />
            </div>
            <button
              type="submit"
              className="h-10 px-6 bg-teal-500 hover:bg-teal-600 text-white font-display font-semibold rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-teal-500/5 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              Draft New Player
            </button>
          </form>

          {/* Roster list */}
          <div className="rounded-2xl border border-slate-800 bg-[#0d1425]/40 overflow-hidden divide-y divide-slate-800">
            {players.map((p) => {
              const isEditing = editingPlayerId === p.id;

              return (
                <div key={p.id} className="p-5 flex flex-col space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-white bg-gradient-to-br ${p.avatarColor}`}>
                        {p.name.substring(0, 2).toUpperCase()}
                      </div>
                      {isEditing ? (
                        <div className="flex gap-2 items-center">
                          <input
                            type="text"
                            value={editPlayerName}
                            onChange={(e) => setEditPlayerName(e.target.value)}
                            className="bg-slate-950 border border-slate-800 px-2 py-1 text-xs rounded text-slate-200"
                          />
                        </div>
                      ) : (
                        <div>
                          <span className="font-display font-bold text-sm text-slate-200">{p.name}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {isEditing ? (
                        <>
                          <button
                            onClick={() => handleSavePlayerEdit(p.id, p.stats)}
                            className="px-3 py-1 bg-emerald-500 hover:bg-emerald-600 text-white text-[11px] font-semibold rounded transition-colors"
                          >
                            Save
                          </button>
                          <button
                            onClick={() => setEditingPlayerId(null)}
                            className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] rounded transition-colors"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          {playerToDeleteId === p.id ? (
                            <div className="flex items-center gap-1.5 bg-red-950/20 border border-red-500/30 p-1 rounded-lg shrink-0">
                              <span className="text-[9px] font-mono text-red-400 px-1 font-bold">Delete?</span>
                              <button
                                onClick={() => {
                                  handleDeletePlayer(p.id);
                                  setPlayerToDeleteId(null);
                                }}
                                className="px-2 py-0.5 bg-red-600 hover:bg-red-500 text-[10px] font-mono font-bold text-white rounded transition-all cursor-pointer"
                              >
                                Yes
                              </button>
                              <button
                                onClick={() => setPlayerToDeleteId(null)}
                                className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-[10px] font-mono font-bold text-slate-300 rounded transition-all cursor-pointer"
                              >
                                No
                              </button>
                            </div>
                          ) : (
                            <>
                              <button
                                onClick={() => {
                                  setEditingPlayerId(p.id);
                                  setEditPlayerName(p.name);
                                  setEditPlayerPositions(p.positions.join(", "));
                                }}
                                className="text-xs font-mono text-teal-400 hover:underline px-2.5 py-1 hover:bg-teal-500/10 rounded"
                              >
                                Edit Profile
                              </button>
                              <button
                                onClick={() => setPlayerToDeleteId(p.id)}
                                className="p-1 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </>
                      )}
                    </div>
                  </div>

                  {/* Manual Stats Editor Inputs Grid (Accordion-like or simple list) */}
                  <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-8 gap-3 bg-slate-950/30 p-4 rounded-xl border border-slate-800/40">
                    {Object.keys(p.stats).map((key) => {
                      const k = key as keyof typeof p.stats;
                      return (
                        <div key={k}>
                          <label className="block text-[9px] font-mono text-slate-500 truncate" title={k}>
                            {k.replace(/([A-Z])/g, " $1")}
                          </label>
                          <input
                            type="number"
                            value={p.stats[k]}
                            disabled={!isEditing}
                            onChange={(e) => {
                              const val = Number(e.target.value);
                              const newStats = { ...p.stats, [k]: val };
                              // Update local state temporarily, user can click save
                              onUpdatePlayers(
                                players.map((x) => (x.id === p.id ? { ...x, stats: newStats } : x))
                              );
                            }}
                            className="w-full h-8 px-2 bg-slate-950 disabled:bg-slate-900 border border-slate-800 rounded font-mono text-xs text-center text-slate-300 focus:outline-none"
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 2b. MANAGE WEEKLY CHALLENGES */}
      {activeSubTab === "challenges" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
          {/* Left Column: Create Form */}
          <div className="lg:col-span-5 bg-[#0b1222]/90 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-4">
            <h3 className="font-display font-extrabold text-base text-teal-400 flex items-center gap-2">
              <Award className="w-5 h-5 text-teal-400" />
              Create Weekly Challenge
            </h3>
            <p className="text-xs text-slate-400">
              Create and publish a new milestone for any of the 4 weeks. These will instantly appear on the Destroyers Weekly Challenges tab.
            </p>

            <form onSubmit={handleCreateChallenge} className="space-y-4 pt-2">
              <div>
                <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1 font-semibold">
                  Challenge Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Midfield General"
                  value={newChallengeTitle}
                  onChange={(e) => setNewChallengeTitle(e.target.value)}
                  className="w-full bg-[#080d1a] border border-slate-800 focus:border-teal-500 rounded-xl px-3.5 py-2 text-xs text-slate-100 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1 font-semibold">
                  Challenge Description
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Provide 6 key passes during the week matches"
                  value={newChallengeDesc}
                  onChange={(e) => setNewChallengeDesc(e.target.value)}
                  className="w-full bg-[#080d1a] border border-slate-800 focus:border-teal-500 rounded-xl px-3.5 py-2 text-xs text-slate-100 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1 font-semibold">
                    Target Metric
                  </label>
                  <select
                    value={newChallengeMetric}
                    onChange={(e) => setNewChallengeMetric(e.target.value as keyof PlayerStats)}
                    className="w-full bg-[#080d1a] border border-slate-800 focus:border-teal-500 rounded-xl px-3.5 py-2 text-xs text-slate-200 focus:outline-none cursor-pointer"
                  >
                    {[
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
                    ].map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1 font-semibold" title="Stat value per match (e.g. 2 goals)">
                    Match Value Target
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={newChallengeValue}
                    onChange={(e) => setNewChallengeValue(Number(e.target.value))}
                    className="w-full bg-[#080d1a] border border-slate-800 focus:border-teal-500 rounded-xl px-3.5 py-2 text-xs text-slate-100 focus:outline-none text-center"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1 font-semibold" title="Number of matches (optional, e.g. 3 matches)">
                    No. of Matches
                  </label>
                  <input
                    type="number"
                    min={1}
                    placeholder="1"
                    value={newChallengeTargetMatches}
                    onChange={(e) => setNewChallengeTargetMatches(e.target.value)}
                    className="w-full bg-[#080d1a] border border-slate-800 focus:border-teal-500 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none text-center"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1 font-semibold">
                    Reward Pts
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={newChallengeReward}
                    onChange={(e) => setNewChallengeReward(Number(e.target.value))}
                    className="w-full bg-[#080d1a] border border-slate-800 focus:border-teal-500 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none text-center"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1 font-semibold">
                    Assign Week
                  </label>
                  <select
                    value={newChallengeWeek}
                    onChange={(e) => setNewChallengeWeek(Number(e.target.value))}
                    className="w-full bg-[#080d1a] border border-slate-800 focus:border-teal-500 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none cursor-pointer text-center"
                  >
                    <option value={1}>Week 1</option>
                    <option value={2}>Week 2</option>
                    <option value={3}>Week 3</option>
                    <option value={4}>Week 4</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full h-10 bg-teal-500 hover:bg-teal-600 text-slate-950 font-display font-extrabold rounded-xl text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-teal-500/10"
              >
                <Plus className="w-4 h-4 text-slate-950" />
                Publish Challenge
              </button>
            </form>
          </div>

          {/* Right Column: Existing Challenges List */}
          <div className="lg:col-span-7 space-y-4">
            <h3 className="font-display font-extrabold text-sm text-slate-200 uppercase tracking-wider">
              Published Challenges ({challenges.length})
            </h3>

            {challenges.length === 0 ? (
              <div className="p-8 border border-dashed border-slate-800 rounded-2xl text-center text-xs text-slate-500">
                No challenges have been published yet.
              </div>
            ) : (
              <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                {[1, 2, 3, 4].map((wk) => {
                  const wkChalls = challenges.filter((c) => c.week === wk);
                  if (wkChalls.length === 0) return null;
                  return (
                    <div key={wk} className="space-y-2">
                      <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
                        Week {wk} Challenges
                      </span>
                      <div className="grid grid-cols-1 gap-2.5">
                        {wkChalls.map((c) => (
                          <div key={c.id} className="bg-slate-900/30 border border-slate-800/80 p-4 rounded-xl flex items-center justify-between gap-4">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="font-display font-bold text-xs text-slate-200">{c.title}</span>
                                <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-teal-500/10 text-teal-400">
                                  +{c.pointsReward} Reward Pts
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-400">{c.description}</p>
                              <span className="text-[10px] font-mono text-slate-500 block uppercase">
                                Target: {c.targetValue} {c.targetMetric.replace(/([A-Z])/g, " $1")} 
                                {c.targetMatches && c.targetMatches > 1 ? ` or more in ${c.targetMatches} matches` : ""}
                              </span>
                            </div>

                            {challengeToDeleteId === c.id ? (
                              <div className="flex items-center gap-1.5 bg-[#080d1a] border border-rose-500/30 p-1.5 rounded-xl shrink-0">
                                <button
                                  onClick={() => {
                                    handleDeleteChallenge(c.id);
                                    setChallengeToDeleteId(null);
                                  }}
                                  className="px-2.5 py-1 bg-red-600 hover:bg-red-500 text-[10px] font-mono font-bold text-white rounded-lg transition-all cursor-pointer"
                                >
                                  Confirm
                                </button>
                                <button
                                  onClick={() => setChallengeToDeleteId(null)}
                                  className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-[10px] font-mono font-bold text-slate-300 rounded-lg transition-all cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => setChallengeToDeleteId(c.id)}
                                className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/15 border border-transparent hover:border-red-500/10 rounded-lg transition-all cursor-pointer shrink-0"
                                title="Delete challenge"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. EDIT POINT RULES */}
      {activeSubTab === "rules" && (
        <div className="space-y-6">
          <div className="p-4 rounded-xl bg-teal-500/5 border border-teal-500/20 text-xs font-mono text-teal-400">
            * Adjusting these values will automatically trigger dynamic point recalculations across the entire 14-player roster.
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Object.keys(rules).map((key) => {
              const k = key as keyof PointRules;
              return (
                <div key={k} className="p-4 rounded-xl border border-slate-800 bg-[#0d1425]/40 flex items-center justify-between gap-4">
                  <div>
                    <label className="block text-xs font-display font-bold text-slate-300">
                      {k.replace(/([A-Z])/g, " $1").replace("G K", "GK").replace("Def", " Defender")}
                    </label>
                    <span className="text-[10px] font-mono text-slate-500 uppercase">Weight</span>
                  </div>

                  <input
                    type="number"
                    step="0.5"
                    value={rules[k]}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      onUpdateRules({
                        ...rules,
                        [k]: val,
                      });
                    }}
                    className="w-16 h-9 bg-slate-950 border border-slate-800 text-teal-400 font-mono text-center rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. MANAGE POLLS / VOTING */}
      {activeSubTab === "polls" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in" id="manage-polls-wrapper">
          {/* Left Column: Create Poll */}
          <div className="lg:col-span-5 p-6 rounded-2xl border border-slate-800 bg-[#0d1425]/40 space-y-5 h-fit" id="create-poll-card">
            <h3 className="font-display font-extrabold text-sm text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <Plus className="w-4 h-4 text-teal-400" />
              Publish New Voting Poll
            </h3>

            <form onSubmit={handleCreatePoll} className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-slate-400 uppercase tracking-wider mb-1.5">Poll Title</label>
                <input
                  type="text"
                  placeholder="e.g. Man of the Matchday 4"
                  value={newPollTitle}
                  onChange={(e) => setNewPollTitle(e.target.value)}
                  className="w-full h-11 px-3 bg-[#070c16] border border-slate-800 rounded-xl text-slate-100 font-display font-medium text-xs focus:outline-none focus:ring-2 focus:ring-teal-500/50 transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 uppercase tracking-wider mb-1.5">Description / Help Text</label>
                <textarea
                  placeholder="e.g. Select the standout performer of the matches."
                  value={newPollDesc}
                  onChange={(e) => setNewPollDesc(e.target.value)}
                  className="w-full min-h-[70px] p-3 bg-[#070c16] border border-slate-800 rounded-xl text-slate-100 font-display font-medium text-xs focus:outline-none focus:ring-2 focus:ring-teal-500/50 transition-all resize-none font-sans"
                  required
                />
              </div>

              {/* Player nominees picker */}
              <div>
                <label className="block text-xs font-mono text-slate-400 uppercase tracking-wider mb-1.5">
                  Select Player Nominees ({pollNomineePlayerIds.length})
                </label>
                <div className="bg-[#070c16] border border-slate-800 rounded-xl p-3.5 max-h-48 overflow-y-auto space-y-2 custom-scrollbar">
                  {players.map((p) => {
                    const isChecked = pollNomineePlayerIds.includes(p.id);
                    return (
                      <label
                        key={p.id}
                        className="flex items-center gap-2.5 text-xs text-slate-300 font-medium cursor-pointer hover:text-slate-100 transition-colors"
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {
                            if (isChecked) {
                              setPollNomineePlayerIds(pollNomineePlayerIds.filter((id) => id !== p.id));
                            } else {
                              setPollNomineePlayerIds([...pollNomineePlayerIds, p.id]);
                            }
                          }}
                          className="rounded border-slate-800 bg-[#0c1424] text-teal-500 focus:ring-teal-500/50 w-4 h-4 cursor-pointer"
                        />
                        <span>{p.name} <span className="text-[10px] text-slate-500">({p.positions.join("/")})</span></span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Custom nominees picker */}
              <div className="space-y-2">
                <label className="block text-xs font-mono text-slate-400 uppercase tracking-wider mb-1.5">
                  Add Custom Nominees
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g. Own Goal, Referee, etc."
                    value={customPollOption}
                    onChange={(e) => setCustomPollOption(e.target.value)}
                    className="flex-1 h-10 px-3 bg-[#070c16] border border-slate-800 rounded-xl text-slate-100 font-display font-medium text-xs focus:outline-none focus:ring-2 focus:ring-teal-500/50 transition-all"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomOption}
                    className="h-10 px-4 bg-slate-800 hover:bg-slate-750 text-slate-300 font-display font-bold text-xs rounded-xl border border-slate-750 transition-all cursor-pointer flex items-center gap-1 active:scale-95"
                  >
                    Add
                  </button>
                </div>

                {customPollOptions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {customPollOptions.map((opt, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1 px-2 py-1 bg-slate-900 border border-slate-800 rounded-lg text-[10px] font-semibold text-slate-300"
                      >
                        {opt}
                        <button
                          type="button"
                          onClick={() => handleRemoveCustomOption(idx)}
                          className="text-slate-500 hover:text-rose-400 font-bold ml-1 text-xs"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="w-full h-11 bg-teal-500 hover:bg-teal-600 text-slate-950 font-display font-bold rounded-xl text-xs uppercase tracking-wider shadow-lg shadow-teal-500/10 flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-95 mt-2"
              >
                <Plus className="w-4 h-4" />
                Publish Poll
              </button>
            </form>
          </div>

          {/* Right Column: Manage & Delete Polls */}
          <div className="lg:col-span-7 space-y-4" id="polls-list-container">
            <h3 className="font-display font-extrabold text-sm text-slate-200 uppercase tracking-wider">
              Published Polls ({polls.length})
            </h3>

            {polls.length === 0 ? (
              <div className="p-12 border border-dashed border-slate-800 rounded-2xl text-center text-xs text-slate-500">
                No voting polls have been published yet. Use the form on the left to create one!
              </div>
            ) : (
              <div className="space-y-4 max-h-[600px] overflow-y-auto pr-1 custom-scrollbar">
                {polls.map((poll) => {
                  const totalPollVotes = poll.options.reduce((sum, o) => sum + o.votes, 0);

                  return (
                    <div
                      key={poll.id}
                      className="p-5 rounded-2xl border border-slate-800 bg-[#0d1425]/40 space-y-4 hover:border-slate-700 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <h4 className="font-display font-bold text-sm text-slate-100">{poll.title}</h4>
                            <span
                              className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-bold uppercase tracking-wider ${
                                poll.isActive
                                  ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/10"
                                  : "bg-slate-900 text-slate-500 border border-slate-800"
                              }`}
                            >
                              {poll.isActive ? "Active" : "Closed"}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 leading-relaxed font-sans">{poll.description}</p>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {pollToDeleteId === poll.id ? (
                            <div className="flex items-center gap-1 bg-red-950/20 border border-red-500/30 p-1 rounded-lg">
                              <span className="text-[10px] font-mono font-bold text-red-400 px-1.5">Delete poll?</span>
                              <button
                                onClick={() => {
                                  handleDeletePoll(poll.id);
                                  setPollToDeleteId(null);
                                }}
                                className="px-2 py-1 bg-red-600 hover:bg-red-500 text-[9px] font-mono font-bold text-white rounded cursor-pointer"
                              >
                                Yes
                              </button>
                              <button
                                onClick={() => setPollToDeleteId(null)}
                                className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-[9px] font-mono font-bold text-slate-300 rounded cursor-pointer"
                              >
                                No
                              </button>
                            </div>
                          ) : pollToResetId === poll.id ? (
                            <div className="flex items-center gap-1 bg-amber-950/20 border border-amber-500/30 p-1 rounded-lg">
                              <span className="text-[10px] font-mono font-bold text-amber-400 px-1.5">Reset votes?</span>
                              <button
                                onClick={() => {
                                  if (onUpdatePolls) {
                                    const updated = polls.map((p) => {
                                      if (p.id === poll.id) {
                                        return {
                                          ...p,
                                          options: p.options.map((o) => ({ ...o, votes: 0 })),
                                        };
                                      }
                                      return p;
                                    });
                                    onUpdatePolls(updated);
                                    triggerSuccess(`Cleared all votes for "${poll.title}".`);
                                  }
                                  setPollToResetId(null);
                                }}
                                className="px-2 py-1 bg-amber-600 hover:bg-amber-500 text-[9px] font-mono font-bold text-slate-950 rounded cursor-pointer"
                              >
                                Yes
                              </button>
                              <button
                                onClick={() => setPollToResetId(null)}
                                className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-[9px] font-mono font-bold text-slate-300 rounded cursor-pointer"
                              >
                                No
                              </button>
                            </div>
                          ) : (
                            <>
                              {/* Close / Open Toggle Button */}
                              <button
                                onClick={() => handleTogglePollActive(poll.id)}
                                className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold font-mono border transition-all cursor-pointer ${
                                  poll.isActive
                                    ? "bg-amber-500/10 border-amber-500/20 text-amber-400 hover:bg-amber-500/20"
                                    : "bg-emerald-500/10 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20"
                                }`}
                              >
                                {poll.isActive ? "Close Poll" : "Open Poll"}
                              </button>

                              {/* Reset votes */}
                              <button
                                onClick={() => setPollToResetId(poll.id)}
                                className="p-1.5 text-slate-400 hover:text-amber-400 hover:bg-amber-500/10 border border-transparent hover:border-amber-500/10 rounded-lg transition-all cursor-pointer shrink-0"
                                title="Reset Votes"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                              </button>

                              {/* Delete Button */}
                              <button
                                onClick={() => setPollToDeleteId(poll.id)}
                                className="p-1.5 text-red-400 hover:text-red-300 hover:bg-red-500/15 border border-transparent hover:border-red-500/10 rounded-lg transition-all cursor-pointer shrink-0"
                                title="Delete Poll"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Vote options count list (just numbers, ke koto vote) */}
                      <div className="space-y-2 pt-2 border-t border-slate-800/50">
                        <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
                          Tally Standings ({totalPollVotes} total votes)
                        </span>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {poll.options.map((opt) => (
                            <div
                              key={opt.id}
                              className="px-3.5 py-2 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between text-xs"
                            >
                              <span className="font-semibold text-slate-300">{opt.name}</span>
                              <span className="font-mono text-teal-400 font-bold bg-teal-500/10 px-2 py-0.5 rounded text-[11px]">
                                {opt.votes} votes
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
