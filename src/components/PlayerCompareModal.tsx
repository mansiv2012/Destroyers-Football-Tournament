import React, { useState, useMemo } from "react";
import { Player, PointRules, PlayerStats } from "../types";
import { X, Trophy, Swords, ArrowLeft, RefreshCw, Sparkles, Check, ChevronRight, Award, Flame } from "lucide-react";

interface CompareModalProps {
  players: Player[];
  playerAId: string;
  onClose: () => void;
  rules: PointRules;
}

const METRICS: {
  label: string;
  compareName: string;
  statKey: keyof PlayerStats;
  ruleKey?: keyof PointRules;
  color: string;
}[] = [
  { label: "CLEAN SHEET", compareName: "clean sheet", statKey: "cleanSheetsGK", ruleKey: "cleanSheetsGK", color: "text-yellow-400" },
  { label: "SAVES", compareName: "saves", statKey: "saves", ruleKey: "saves", color: "text-yellow-400" },
  { label: "PENALTY SAVE", compareName: "penalty save", statKey: "penaltySaves", ruleKey: "penaltySaves", color: "text-yellow-400" },
  { label: "GOAL CONCEDED", compareName: "goals conceded", statKey: "goalsConceded", ruleKey: "goalsConceded", color: "text-red-400" },
  { label: "TACKLES", compareName: "tackles", statKey: "tackles", ruleKey: "tackles", color: "text-blue-400" },
  { label: "CLEARANCES", compareName: "clearances", statKey: "clearances", ruleKey: "clearances", color: "text-blue-400" },
  { label: "BLOCKS", compareName: "blocks", statKey: "blocks", ruleKey: "blocks", color: "text-blue-400" },
  { label: "CLEAN SHEET (DF)", compareName: "clean sheet (df)", statKey: "cleanSheetsDef", ruleKey: "cleanSheetsDef", color: "text-blue-400" },
  { label: "CHANCES CREATED", compareName: "chances created", statKey: "chancesCreated", ruleKey: "chancesCreated", color: "text-emerald-400" },
  { label: "INTERCEPTIONS", compareName: "interceptions", statKey: "interceptions", ruleKey: "interceptions", color: "text-emerald-400" },
  { label: "KEY PASSES", compareName: "key passes", statKey: "keyPasses", ruleKey: "keyPasses", color: "text-emerald-400" },
  { label: "GOALS", compareName: "goals", statKey: "goals", ruleKey: "goals", color: "text-rose-400" },
  { label: "CHANCES MISSED", compareName: "big chances missed", statKey: "bigChancesMissed", ruleKey: "bigChancesMissed", color: "text-red-400" },
  { label: "ASSISTS", compareName: "assists", statKey: "assists", ruleKey: "assists", color: "text-rose-400" },
  { label: "MOTM", compareName: "motm", statKey: "motm", ruleKey: "motm", color: "text-teal-400" },
  { label: "WINNING GOAL", compareName: "winning goal", statKey: "winningGoals", ruleKey: "winningGoals", color: "text-teal-400" },
  { label: "WIN. PENALTY", compareName: "winning penalty", statKey: "winningPenalties", ruleKey: "winningPenalties", color: "text-teal-400" },
  { label: "FAIR PLAY", compareName: "fair play", statKey: "fairPlay", ruleKey: "fairPlay", color: "text-teal-400" },
  { label: "WINS", compareName: "wins", statKey: "wins", ruleKey: "wins", color: "text-emerald-400" },
  { label: "DRAWS", compareName: "draws", statKey: "draws", ruleKey: "draws", color: "text-slate-300" },
  { label: "LOSSES", compareName: "losses", statKey: "losses", ruleKey: "losses", color: "text-slate-500" },
  { label: "FOUL", compareName: "fouls", statKey: "fouls", ruleKey: "fouls", color: "text-red-400" },
  { label: "OWN GOAL", compareName: "own goals", statKey: "ownGoals", ruleKey: "ownGoals", color: "text-red-500" },
  { label: "PENALTY MISSED", compareName: "penalty missed", statKey: "penaltiesMissed", ruleKey: "penaltiesMissed", color: "text-red-500" },
  { label: "DISSENT / CARD", compareName: "dissent", statKey: "dissent", ruleKey: "dissent", color: "text-red-500" },
  { label: "BONUS POINTS", compareName: "bonus points", statKey: "customBonusPoints", color: "text-violet-400" },
  { label: "MINUS POINTS", compareName: "minus points", statKey: "customMinusPoints", color: "text-violet-400" },
];

export default function PlayerCompareModal({ players, playerAId, onClose, rules }: CompareModalProps) {
  const [viewMode, setViewMode] = useState<"select" | "matrix">("select");
  
  // State for selected players
  const [player1Id, setPlayer1Id] = useState<string>(playerAId);
  const [player2Id, setPlayer2Id] = useState<string>("");

  // Keep player2Id and player1Id unique if player1Id is changed
  const handlePlayer1Change = (newId: string) => {
    setPlayer1Id(newId);
    if (newId === player2Id) {
      setPlayer2Id("");
    }
  };

  const player1 = useMemo(() => {
    return players.find((p) => p.id === player1Id) || { id: "", name: "Unknown", avatarColor: "from-slate-500 to-slate-600", stats: {}, rank: 0, totalPoints: 0 };
  }, [players, player1Id]);

  const player2 = useMemo(() => {
    return players.find((p) => p.id === player2Id) || { id: "", name: "Unknown", avatarColor: "from-slate-500 to-slate-600", stats: {}, rank: 0, totalPoints: 0 };
  }, [players, player2Id]);

  // Generate comparison data
  const comparisonTexts = useMemo(() => {
    if (!player1 || !player2 || !player1.stats || !player2.stats) return [];
    
    const texts: { text: string; isEqual: boolean; winnerId?: string; metricLabel: string; color: string }[] = [];

    METRICS.forEach((m) => {
      const valA = (player1.stats[m.statKey] || 0) as number;
      const valB = (player2.stats[m.statKey] || 0) as number;

      const multiplier = m.statKey === "customMinusPoints" ? -1 : (m.ruleKey ? rules[m.ruleKey] : 1);
      const pts1 = Number((valA * multiplier).toFixed(1));
      const pts2 = Number((valB * multiplier).toFixed(1));

      if (valA === valB) {
        texts.push({
          text: `${player1.name} and ${player2.name} both have ${valA} ${m.compareName}, they are equal.`,
          isEqual: true,
          metricLabel: m.label,
          color: m.color,
        });
      } else {
        // Decide winner for the metric based on who has better performance.
        // For general stats, higher is better. But for negative stats (Goals Conceded, fouls, own goals, penalty missed, dissent, customMinusPoints), lower is better!
        const isNegativeStat = ["goalsConceded", "fouls", "ownGoals", "penaltiesMissed", "dissent", "customMinusPoints"].includes(m.statKey);
        const isWinner1 = isNegativeStat ? valA < valB : valA > valB;
        
        const winner = isWinner1 ? player1 : player2;
        const loser = isWinner1 ? player2 : player1;
        const winVal = isWinner1 ? valA : valB;
        const loseVal = isWinner1 ? valB : valA;
        const winPts = isWinner1 ? pts1 : pts2;
        const losePts = isWinner1 ? pts2 : pts1;
        const diff = Math.abs(valA - valB);

        // Standard string exactly mimicking the video:
        // Goals: Talha has 3 (pts 36) by 3, Mansiv has 0.
        // Or if we want to include loser pts if present
        const loserPtsStr = loseVal !== 0 || losePts !== 0 ? ` (pts ${losePts})` : "";
        
        texts.push({
          text: `${m.label}: ${winner.name} has ${winVal} (pts ${winPts}) by ${diff}, ${loser.name} has ${loseVal}${loserPtsStr}.`,
          isEqual: false,
          winnerId: winner.id,
          metricLabel: m.label,
          color: m.color,
        });
      }
    });

    return texts;
  }, [player1, player2, rules]);

  // Overall statistics highlights
  const statsOverview = useMemo(() => {
    let p1Wins = 0;
    let p2Wins = 0;
    let ties = 0;

    if (!player1 || !player2 || !player1.stats || !player2.stats) {
      return { p1Wins, p2Wins, ties };
    }

    METRICS.forEach((m) => {
      const valA = (player1.stats[m.statKey] || 0) as number;
      const valB = (player2.stats[m.statKey] || 0) as number;
      if (valA === valB) {
        ties++;
      } else {
        const isNegativeStat = ["goalsConceded", "fouls", "ownGoals", "penaltiesMissed", "dissent", "customMinusPoints"].includes(m.statKey);
        const isWinner1 = isNegativeStat ? valA < valB : valA > valB;
        if (isWinner1) p1Wins++;
        else p2Wins++;
      }
    });

    return { p1Wins, p2Wins, ties };
  }, [player1, player2]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md transition-all duration-300" id="compare-modal-backdrop">
      {viewMode === "select" ? (
        <div
          className="relative w-full max-w-md overflow-hidden rounded-2xl border border-slate-800 bg-[#0c1424] shadow-2xl p-6 space-y-6 animate-in fade-in zoom-in-95 duration-200"
          id="compare-select-container"
        >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <Swords className="w-5 h-5 text-teal-400" />
                <h3 className="text-sm font-display font-black text-slate-100 uppercase tracking-wider">
                  SELECT PLAYERS
                </h3>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                id="close-compare-select"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Selection Form */}
            <div className="space-y-5">
              {/* Player 1 dropdown */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-400 block">
                  PLAYER 1
                </label>
                <select
                  value={player1Id}
                  onChange={(e) => handlePlayer1Change(e.target.value)}
                  className="w-full h-11 px-3 bg-[#111a2e]/80 border border-slate-800 rounded-xl text-slate-100 font-display font-medium text-xs focus:outline-none focus:ring-2 focus:ring-teal-500/50 transition-all cursor-pointer"
                  id="select-player-1"
                >
                  <option value="" disabled className="text-slate-500 text-xs">Select first player...</option>
                  {players.map((p) => (
                    <option key={p.id} value={p.id} className="bg-[#0c1424] text-slate-200 text-xs">
                      {p.name} ({p.totalPoints} pts)
                    </option>
                  ))}
                </select>
              </div>

              {/* VS Badge */}
              <div className="relative flex items-center justify-center py-2">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-800/80"></div>
                </div>
                <span className="relative px-3.5 py-1 text-[10px] font-mono font-black tracking-widest text-teal-400 bg-[#0c1424] border border-slate-800 rounded-full shadow-lg">
                  V S
                </span>
              </div>

              {/* Player 2 dropdown */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-400 block">
                  PLAYER 2
                </label>
                <select
                  value={player2Id}
                  onChange={(e) => setPlayer2Id(e.target.value)}
                  className="w-full h-11 px-3 bg-[#111a2e]/80 border border-slate-800 rounded-xl text-slate-100 font-display font-medium text-xs focus:outline-none focus:ring-2 focus:ring-teal-500/50 transition-all cursor-pointer"
                  id="select-player-2"
                >
                  <option value="" disabled className="text-slate-500 text-xs">Select another player...</option>
                  {players
                    .filter((p) => p.id !== player1Id)
                    .map((p) => (
                      <option key={p.id} value={p.id} className="bg-[#0c1424] text-slate-200 text-xs">
                        {p.name} ({p.totalPoints} pts)
                      </option>
                    ))}
                </select>
              </div>
            </div>

            {/* Compare Action */}
            <button
              onClick={() => {
                if (player1Id && player2Id) setViewMode("matrix");
              }}
              disabled={!player1Id || !player2Id}
              className="w-full mt-2 py-3 bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-white font-display font-black text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-teal-500/10 hover:shadow-teal-400/20 transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none"
              id="compare-now-btn"
            >
              <Swords className="w-4 h-4" />
              Compare Now
            </button>
          </div>
        ) : (
          <div
            className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-slate-800 bg-[#090f1b] shadow-2xl flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200"
            id="compare-matrix-container"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-[#0c1424]">
              <div className="flex items-center gap-3">
                <Swords className="w-5 h-5 text-teal-400 animate-pulse" />
                <h3 className="text-sm font-display font-black text-slate-100 uppercase tracking-wider">
                  COMPARISON MATRIX
                </h3>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                id="close-compare-matrix"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Dynamic Comparison Dashboard Banner (Bento Style) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-5 bg-[#0b1222]/60 border-b border-slate-800/80">
              {/* Player 1 Quick Profile */}
              <div className="p-3.5 rounded-xl bg-gradient-to-br from-teal-500/5 to-transparent border border-teal-500/15 flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-white bg-gradient-to-br ${player1.avatarColor} shadow-md`}>
                  {player1.name.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <h4 className="font-display font-extrabold text-sm text-teal-300 leading-tight">{player1.name}</h4>
                  <p className="text-[10px] font-mono text-slate-400 mt-0.5 uppercase">Rank #{player1.rank} • {player1.totalPoints} pts • {player1.ppm !== undefined ? player1.ppm.toFixed(2) : "0.00"} PPM</p>
                </div>
              </div>

              {/* Dynamic Metric Battle */}
              <div className="p-3.5 rounded-xl border border-slate-800/80 bg-[#070b14]/70 flex flex-col justify-center items-center text-center">
                <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest">METRIC STANDOFF</span>
                <div className="flex items-center gap-3 mt-1.5">
                  <span className="text-xs font-mono font-bold text-teal-400">{statsOverview.p1Wins} wins</span>
                  <span className="text-slate-700 font-black">•</span>
                  <span className="text-xs font-mono font-bold text-slate-400">{statsOverview.ties} ties</span>
                  <span className="text-slate-700 font-black">•</span>
                  <span className="text-xs font-mono font-bold text-violet-400">{statsOverview.p2Wins} wins</span>
                </div>
              </div>

              {/* Player 2 Quick Profile */}
              <div className="p-3.5 rounded-xl bg-gradient-to-br from-violet-500/5 to-transparent border border-violet-500/15 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-white bg-gradient-to-br ${player2.avatarColor} shadow-md`}>
                    {player2.name.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h4 className="font-display font-extrabold text-sm text-violet-300 leading-tight">{player2.name}</h4>
                    <p className="text-[10px] font-mono text-slate-400 mt-0.5 uppercase">Rank #{player2.rank} • {player2.totalPoints} pts • {player2.ppm !== undefined ? player2.ppm.toFixed(2) : "0.00"} PPM</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Main Stats Scroll View */}
            <div className="p-6 space-y-6 overflow-y-auto no-scrollbar flex-1 bg-[#090f1b]">
              
              {/* 1. HORIZONTAL SCROLLABLE TABLE GRID */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-400">
                    Raw Stats Head-to-Head Comparison
                  </h4>
                  <span className="text-[9px] font-mono text-slate-500 uppercase">← Swipe horizontally to view all stats →</span>
                </div>
                
                <div className="overflow-x-auto rounded-xl border border-slate-800 bg-[#070b14]/50 custom-scrollbar" id="compare-table-wrapper">
                  <table className="w-full text-left border-collapse table-auto">
                    <thead>
                      <tr className="border-b border-slate-800 bg-slate-900/30 text-[9px] font-mono text-slate-500 uppercase tracking-widest">
                        <th className="sticky left-0 z-20 bg-[#070b14] border-r border-slate-800 px-4 py-3 min-w-[130px] font-black text-slate-400">
                          PLAYER
                        </th>
                        {METRICS.map((m, i) => (
                          <th key={i} className="px-5 py-3 text-center border-r border-slate-800/40 min-w-[110px] hover:text-slate-200 transition-colors">
                            {m.label}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-900/80">
                      {/* Player 1 Row */}
                      <tr className="hover:bg-slate-900/15 transition-all text-xs">
                        <td className="sticky left-0 z-10 bg-[#0a101d] border-r border-slate-800/80 px-4 py-3 min-w-[130px] font-display font-extrabold text-teal-400 shadow-[4px_0_10px_rgba(0,0,0,0.4)]">
                          {player1.name}
                        </td>
                        {METRICS.map((m, i) => {
                          const val = (player1.stats[m.statKey] || 0) as number;
                          const otherVal = (player2.stats[m.statKey] || 0) as number;
                          const isNegative = ["goalsConceded", "fouls", "ownGoals", "penaltiesMissed", "dissent", "customMinusPoints"].includes(m.statKey);
                          const isBetter = isNegative ? val < otherVal : val > otherVal;
                          const isTie = val === otherVal;
                          return (
                            <td key={i} className={`px-5 py-3 text-center font-mono border-r border-slate-900/40 ${isTie ? "text-slate-400 font-medium" : isBetter ? "text-emerald-400 font-bold bg-emerald-500/5" : "text-slate-500"}`}>
                              {val}
                            </td>
                          );
                        })}
                      </tr>

                      {/* Player 2 Row */}
                      <tr className="hover:bg-slate-900/15 transition-all text-xs">
                        <td className="sticky left-0 z-10 bg-[#0a101d] border-r border-slate-800/80 px-4 py-3 min-w-[130px] font-display font-extrabold text-violet-400 shadow-[4px_0_10px_rgba(0,0,0,0.4)]">
                          {player2.name}
                        </td>
                        {METRICS.map((m, i) => {
                          const val = (player2.stats[m.statKey] || 0) as number;
                          const otherVal = (player1.stats[m.statKey] || 0) as number;
                          const isNegative = ["goalsConceded", "fouls", "ownGoals", "penaltiesMissed", "dissent", "customMinusPoints"].includes(m.statKey);
                          const isBetter = isNegative ? val < otherVal : val > otherVal;
                          const isTie = val === otherVal;
                          return (
                            <td key={i} className={`px-5 py-3 text-center font-mono border-r border-slate-900/40 ${isTie ? "text-slate-400 font-medium" : isBetter ? "text-emerald-400 font-bold bg-emerald-500/5" : "text-slate-500"}`}>
                              {val}
                            </td>
                          );
                        })}
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 2. DETAILED COMPARATIVE SENTENCE LIST */}
              <div className="space-y-2 flex flex-col">
                <h4 className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-400">
                  Calculated Breakdown & Points Difference
                </h4>
                
                <div 
                  className="max-h-64 overflow-y-auto space-y-2 p-4 rounded-xl border border-slate-800/60 bg-[#070b14]/50 custom-scrollbar"
                  id="comparison-texts-scroll-box"
                >
                  {comparisonTexts.map((item, idx) => (
                    <div 
                      key={idx}
                      className={`px-4 py-2.5 rounded-lg text-xs flex items-center gap-3 border transition-colors ${
                        item.isEqual 
                          ? "bg-slate-900/20 border-slate-900/80 text-slate-400"
                          : item.winnerId === player1.id
                            ? "bg-teal-500/[0.02] border-teal-500/10 text-slate-300"
                            : "bg-violet-500/[0.02] border-violet-500/10 text-slate-300"
                      }`}
                    >
                      {item.isEqual ? (
                        <div className="w-1.5 h-1.5 rounded-full bg-slate-500 shrink-0" />
                      ) : item.winnerId === player1.id ? (
                        <div className="w-1.5 h-1.5 rounded-full bg-teal-400 shrink-0 shadow-[0_0_6px_#2dd4bf]" />
                      ) : (
                        <div className="w-1.5 h-1.5 rounded-full bg-violet-400 shrink-0 shadow-[0_0_6px_#a78bfa]" />
                      )}
                      
                      <div className="leading-relaxed">
                        {/* Dynamic statement rendering */}
                        {item.text}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Footer Buttons */}
            <div className="px-6 py-4 border-t border-slate-800 bg-[#0c1424] flex gap-3">
              <button
                onClick={() => setViewMode("select")}
                className="flex-1 py-3 bg-[#111a2e] hover:bg-[#15223c] border border-slate-800 font-display font-black text-xs text-slate-300 uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-[0.98]"
                id="change-players-btn"
              >
                <ArrowLeft className="w-4 h-4" />
                Change Players
              </button>
              <button
                onClick={onClose}
                className="px-6 py-3 bg-slate-900/40 hover:bg-slate-800 border border-slate-800 font-display font-semibold text-xs text-slate-400 hover:text-white rounded-xl transition-all cursor-pointer"
                id="close-compare-modal-btn"
              >
                Close Comparison
              </button>
            </div>
          </div>
        )}
    </div>
  );
}
