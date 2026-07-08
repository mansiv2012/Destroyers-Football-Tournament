import React, { useState, useMemo } from "react";
import { Player, PointRules, PlayerStats } from "../types";
import {
  Shield,
  Star,
  Award,
  Zap,
  Swords,
  PlusCircle,
  MinusCircle,
  TrendingUp,
  Search,
  CheckCircle,
  AlertTriangle,
  XCircle,
  User,
  Lock,
  Unlock,
  RotateCcw
} from "lucide-react";

interface PlayerProfileViewProps {
  players: Player[];
  selectedPlayerId: string;
  onSelectPlayer: (id: string) => void;
  rules: PointRules;
  onCompareClick: () => void;
  onUpdatePlayers?: (players: Player[]) => void;
  isAdminUnlocked?: boolean;
  onSetAdminUnlocked?: (unlocked: boolean) => void;
}

const EMPTY_STATS: PlayerStats = {
  cleanSheetsGK: 0, saves: 0, penaltySaves: 0, goalsConceded: 0,
  tackles: 0, clearances: 0, blocks: 0, cleanSheetsDef: 0,
  chancesCreated: 0, interceptions: 0, keyPasses: 0,
  goals: 0, bigChancesMissed: 0, assists: 0,
  motm: 0, winningGoals: 0, winningPenalties: 0, fairPlay: 0, wins: 0, draws: 0, losses: 0,
  fouls: 0, ownGoals: 0, penaltiesMissed: 0, dissent: 0,
};

export default function PlayerProfileView({
  players,
  selectedPlayerId,
  onSelectPlayer,
  rules,
  onCompareClick,
  onUpdatePlayers,
  isAdminUnlocked = false,
  onSetAdminUnlocked,
}: PlayerProfileViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [localPin, setLocalPin] = useState("");
  const [pinError, setPinError] = useState(false);

  // Find the currently selected player
  const activePlayer = useMemo(() => {
    return players.find((p) => p.id === selectedPlayerId) || players[0];
  }, [players, selectedPlayerId]);

  // Ensure activePlayer has safe stats and todayStats
  const stats = activePlayer.stats || { ...EMPTY_STATS };
  const todayStats = activePlayer.todayStats || { ...EMPTY_STATS };

  // Filter players based on search query
  const filteredPlayers = useMemo(() => {
    if (!searchQuery.trim()) return players;
    return players.filter((p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [players, searchQuery]);

  // Calculate dynamic game metrics (0-100 rating scores)
  const ratings = useMemo(() => {
    const pStats = stats;
    const attack = Math.min(100, Math.round((((pStats.goals || 0) * 12 + (pStats.assists || 0) * 8 + (pStats.chancesCreated || 0) * 4) / 45) * 100)) || 0;
    const defense = Math.min(100, Math.round((((pStats.tackles || 0) * 4 + (pStats.clearances || 0) * 2 + (pStats.blocks || 0) * 3 + (pStats.cleanSheetsDef || 0) * 15) / 50) * 100)) || 0;
    const midfield = Math.min(100, Math.round((((pStats.chancesCreated || 0) * 6 + (pStats.keyPasses || 0) * 4 + (pStats.interceptions || 0) * 4) / 45) * 100)) || 0;
    const goalkeeping = Math.min(100, Math.round((((pStats.saves || 0) * 3 + (pStats.cleanSheetsGK || 0) * 20 + (pStats.penaltySaves || 0) * 25) / 55) * 100)) || 0;

    return { attack, defense, midfield, goalkeeping };
  }, [stats]);

  // Calculate win rate statistics
  const matchRecord = useMemo(() => {
    const w = stats.wins || 0;
    const d = stats.draws || 0;
    const l = stats.losses || 0;
    const total = w + d + l;
    const winRate = total > 0 ? Math.round((w / total) * 100) : 0;
    return { w, d, l, total, winRate };
  }, [stats]);

  // Render individual metric cards inside categories
  const renderMetricCard = (
    label: string,
    value: number,
    pointRuleValue: number,
    hoverBorderClass: string,
    colorClasses: string = "text-slate-100"
  ) => {
    const pointsContribution = Number((value * pointRuleValue).toFixed(1));
    const isNegative = pointsContribution < 0;
    const isPositive = pointsContribution > 0;
    const isZero = pointsContribution === 0;

    return (
      <div className={`bg-slate-900/60 p-3.5 rounded-xl border border-slate-800/80 transition-all flex flex-col justify-between hover:scale-[1.02] ${hoverBorderClass} ${isZero ? "opacity-60" : "opacity-100 shadow-md shadow-slate-950/20"}`}>
        <div>
          <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block mb-1">
            {label}
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className={`text-2xl font-mono font-bold ${colorClasses}`}>
              {value}
            </span>
            <span className="text-[10px] text-slate-500 font-mono">
              (x{pointRuleValue})
            </span>
          </div>
        </div>
        <div className="mt-2 text-[10px] font-mono font-bold flex items-center">
          <span
            className={`px-1.5 py-0.5 rounded ${
              isNegative
                ? "bg-red-500/10 text-red-400"
                : isPositive
                ? "bg-emerald-500/10 text-emerald-400"
                : "bg-slate-800 text-slate-500"
            }`}
          >
            {isPositive ? `+${pointsContribution}` : pointsContribution} pts
          </span>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 animate-fade-in pb-16" id="player-profile-view-container">
      {/* SQUAD ROSTER NAVIGATION PANEL (Grid instead of Horizontal Scroll) */}
      <div className="bg-slate-950/60 p-5 rounded-2xl border border-slate-800/80 space-y-4" id="squad-roster-panel">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-display font-bold text-sm text-slate-200 flex items-center gap-2">
              <User className="w-4 h-4 text-teal-400" />
              Destroyers Squad Bench
            </h3>
            <p className="text-[10px] font-mono text-slate-400">
              Select any player to load their profile, monthly championship stats, and today's report.
            </p>
          </div>
          {/* Real-time search query box */}
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search squad..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#0a0f1d] border border-slate-800 text-slate-200 text-xs rounded-xl pl-9 pr-4 py-2.5 focus:outline-none focus:border-teal-500/50 transition-colors placeholder:text-slate-500"
            />
          </div>
        </div>

        {/* Beautiful horizontal scrollable list of player cards */}
        <div className="flex overflow-x-auto gap-2.5 pt-3 pb-3 border-t border-slate-900/60 custom-scrollbar" id="squad-bench-players-grid">
          {filteredPlayers.length > 0 ? (
            filteredPlayers.map((p) => {
              const isActive = p.id === activePlayer.id;
              return (
                <button
                  id={`player-btn-${p.id}`}
                  key={p.id}
                  onClick={() => onSelectPlayer(p.id)}
                  className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                    isActive
                      ? "bg-gradient-to-r from-teal-500/10 to-teal-500/5 border-teal-500/90 text-teal-300 shadow-md shadow-teal-500/5 ring-1 ring-teal-500/30 scale-[1.02]"
                      : "bg-[#0b1120]/40 border-slate-900 text-slate-400 hover:border-slate-800 hover:text-slate-200"
                  }`}
                >
                  <span className={`w-6 h-6 rounded-md flex items-center justify-center font-black text-[10px] bg-gradient-to-br ${p.avatarColor} text-white shadow-inner shrink-0`}>
                    {p.name.substring(0, 2).toUpperCase()}
                  </span>
                  <div className="text-left leading-tight">
                    <span className="block font-bold text-slate-200 text-[11px]">{p.name}</span>
                    <span className="text-[9px] font-mono text-slate-400 block mt-0.5">
                      {p.totalPoints} pts • {((p.stats.wins || 0) + (p.stats.draws || 0) + (p.stats.losses || 0))} M • <span className="text-teal-400 font-bold">{p.ppm !== undefined ? p.ppm.toFixed(2) : "0.00"} PPM</span>
                    </span>
                  </div>
                </button>
              );
            })
          ) : (
            <div className="text-center py-4 w-full text-xs font-mono text-slate-500">
              No squad players found matching "{searchQuery}"
            </div>
          )}
        </div>
      </div>

      {/* CORE PROFILE INTERACTIVE DISPLAY */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: FIFA STYLE AVATAR ULTIMATE CARD & ATTRIBUTES */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          
          {/* FUT Player Card Container */}
          <div className="relative overflow-hidden p-6 rounded-3xl border border-teal-500/20 bg-gradient-to-b from-[#0e172a] via-[#090f1d] to-[#040810] shadow-2xl flex flex-col items-center justify-center group" id="fut-card-container">
            
            {/* Background glowing effects */}
            <div className={`absolute inset-0 bg-gradient-to-tr ${activePlayer.avatarColor} opacity-5 blur-3xl group-hover:opacity-10 transition-opacity duration-700`} />
            <div className="absolute top-0 right-0 w-32 h-32 bg-teal-500/5 rounded-full blur-3xl pointer-events-none" />

            {/* FUT Card Header Badges */}
            <div className="w-full flex items-center justify-between relative z-10 border-b border-slate-900 pb-4 mb-2">
              <div className="flex flex-col items-start">
                <span className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest">RANK</span>
                <span className="text-2xl font-display font-black text-slate-100 tracking-tight leading-none mt-1">
                  #{activePlayer.rank}
                </span>
              </div>

              <div className="flex flex-col items-center bg-teal-500/10 border border-teal-500/20 px-3 py-1 rounded-xl">
                <span className="text-[9px] font-mono font-bold text-teal-400 uppercase tracking-widest">PPM</span>
                <span className="text-2xl font-mono font-black text-teal-400 tracking-tight leading-none mt-1">
                  {activePlayer.ppm !== undefined ? activePlayer.ppm.toFixed(2) : "0.00"}
                </span>
              </div>

              <div className="flex flex-col items-end">
                <span className="text-[9px] font-mono font-bold text-emerald-400 uppercase tracking-widest">OVR PTS</span>
                <span className="text-2xl font-mono font-black text-emerald-400 leading-none mt-1">
                  {activePlayer.totalPoints}
                </span>
              </div>
            </div>

            {/* Giant Graphic Avatar Display (Without position badge) */}
            <div className="mt-10 mb-6 relative">
              <div className={`absolute -inset-4 rounded-full bg-gradient-to-br ${activePlayer.avatarColor} opacity-25 blur-md animate-pulse`} />
              <div className="absolute -inset-1.5 rounded-full border border-slate-700/50" />
              
              <div className={`w-28 h-28 rounded-full flex items-center justify-center font-display font-black text-4xl text-white bg-gradient-to-tr ${activePlayer.avatarColor} shadow-xl relative z-10 border-2 border-slate-900`}>
                {activePlayer.name.substring(0, 2).toUpperCase()}
              </div>
            </div>

            {/* Player Information Labels (Without position tags) */}
            <div className="text-center space-y-1.5 relative z-10 w-full">
              <h2 className="text-2xl font-display font-extrabold text-slate-100 tracking-tight">
                {activePlayer.name}
              </h2>
            </div>

            {/* Win/Draw/Loss Distribution Card */}
            <div className="w-full mt-6 pt-5 border-t border-slate-900 space-y-2 relative z-10">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-400">Match Record ({matchRecord.total} matches)</span>
                <span className="text-emerald-400 font-bold">{matchRecord.winRate}% Win Rate</span>
              </div>
              
              {/* Dynamic segmented progress bar */}
              <div className="h-2 w-full rounded-full bg-slate-950 overflow-hidden flex">
                {matchRecord.total > 0 ? (
                  <>
                    <div
                      style={{ width: `${(matchRecord.w / matchRecord.total) * 100}%` }}
                      className="bg-emerald-500 h-full"
                      title={`${matchRecord.w} Wins`}
                    />
                    <div
                      style={{ width: `${(matchRecord.d / matchRecord.total) * 100}%` }}
                      className="bg-slate-400 h-full"
                      title={`${matchRecord.d} Draws`}
                    />
                    <div
                      style={{ width: `${(matchRecord.l / matchRecord.total) * 100}%` }}
                      className="bg-rose-500 h-full"
                      title={`${matchRecord.l} Losses`}
                    />
                  </>
                ) : (
                  <div className="w-full bg-slate-800 h-full" />
                )}
              </div>

              {/* Stat legends */}
              <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 pt-0.5">
                <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> {matchRecord.w} Wins</span>
                <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-slate-400" /> {matchRecord.d} Draws</span>
                <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-rose-500" /> {matchRecord.l} Losses</span>
              </div>
            </div>

          </div>

          {/* ATTRIBUTE RADAR SCORES BAR GRAPH */}
          <div className="p-5 rounded-3xl border border-slate-900 bg-slate-950/40 space-y-4" id="attributes-breakdown-card">
            <h4 className="font-display font-bold text-xs text-slate-300 uppercase tracking-widest flex items-center gap-2">
              <TrendingUp className="w-3.5 h-3.5 text-teal-400" />
              Tactical Attribute Levels
            </h4>
            
            <div className="space-y-3.5 text-xs font-mono">
              {/* Attacking Progress */}
              <div className="space-y-1">
                <div className="flex justify-between text-slate-400">
                  <span>ATTACKING IMPACT</span>
                  <span className="text-rose-400 font-bold">{ratings.attack} / 100</span>
                </div>
                <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
                  <div style={{ width: `${ratings.attack}%` }} className="bg-rose-500 h-full rounded-full" />
                </div>
              </div>

              {/* Midfield Progress */}
              <div className="space-y-1">
                <div className="flex justify-between text-slate-400">
                  <span>PLAYMAKING VISION</span>
                  <span className="text-emerald-400 font-bold">{ratings.midfield} / 100</span>
                </div>
                <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
                  <div style={{ width: `${ratings.midfield}%` }} className="bg-emerald-500 h-full rounded-full" />
                </div>
              </div>

              {/* Defending Progress */}
              <div className="space-y-1">
                <div className="flex justify-between text-slate-400">
                  <span>DEFENSIVE SOLIDITY</span>
                  <span className="text-blue-400 font-bold">{ratings.defense} / 100</span>
                </div>
                <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
                  <div style={{ width: `${ratings.defense}%` }} className="bg-blue-500 h-full rounded-full" />
                </div>
              </div>

              {/* Goalkeeping Progress */}
              <div className="space-y-1">
                <div className="flex justify-between text-slate-400">
                  <span>GOALKEEPING REFLEX</span>
                  <span className="text-yellow-400 font-bold">{ratings.goalkeeping} / 100</span>
                </div>
                <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
                  <div style={{ width: `${ratings.goalkeeping}%` }} className="bg-yellow-500 h-full rounded-full" />
                </div>
              </div>
            </div>
            
            <p className="text-[9px] font-mono text-slate-500 text-center leading-tight">
              Calculated dynamically relative to championship performance rules.
            </p>
          </div>

        </div>

        {/* RIGHT COLUMN: DETAILED METRICS GRID */}
        <div className="lg:col-span-7 space-y-6">

          {/* GRID OF TOTAL CUMULATIVE STATS CATEGORIES (The original display) */}
          <div className="space-y-4">
            <h3 className="font-display font-extrabold text-base text-slate-300 px-1 pt-2 uppercase tracking-wider flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" />
              Monthly Championship Cumulative Totals
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* GK Category (Yellow Accent) */}
              <div className="p-5 rounded-2xl border border-slate-900 bg-slate-950/20 space-y-4 hover:border-yellow-500/10 transition-colors">
                <h3 className="font-display font-bold text-xs text-yellow-400 flex items-center gap-2 border-b border-slate-900 pb-2.5 uppercase tracking-wider">
                  <Shield className="w-4 h-4 text-yellow-400" />
                  Goalkeeper (GK)
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {renderMetricCard("Clean Sheets", stats.cleanSheetsGK, rules.cleanSheetsGK, "hover:border-yellow-500/40 hover:bg-yellow-500/5", "text-yellow-400")}
                  {renderMetricCard("Saves", stats.saves, rules.saves, "hover:border-yellow-500/30 hover:bg-yellow-500/5", "text-slate-100")}
                  {renderMetricCard("Penalty Saves", stats.penaltySaves, rules.penaltySaves, "hover:border-yellow-500/30 hover:bg-yellow-500/5", "text-slate-100")}
                  {renderMetricCard("Conceded", stats.goalsConceded, rules.goalsConceded, "hover:border-red-500/30 hover:bg-red-500/5", "text-red-400")}
                </div>
              </div>

              {/* Defender Category (Blue Accent) */}
              <div className="p-5 rounded-2xl border border-slate-900 bg-slate-950/20 space-y-4 hover:border-blue-500/10 transition-colors">
                <h3 className="font-display font-bold text-xs text-blue-400 flex items-center gap-2 border-b border-slate-900 pb-2.5 uppercase tracking-wider">
                  <Shield className="w-4 h-4 text-blue-400" />
                  Defender
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {renderMetricCard("Tackles", stats.tackles, rules.tackles, "hover:border-blue-500/40 hover:bg-blue-500/5", "text-blue-400")}
                  {renderMetricCard("Clearances", stats.clearances, rules.clearances, "hover:border-blue-500/30 hover:bg-blue-500/5", "text-slate-100")}
                  {renderMetricCard("Blocks", stats.blocks, rules.blocks, "hover:border-blue-500/30 hover:bg-blue-500/5", "text-slate-100")}
                  {renderMetricCard("Clean Sheet (DF)", stats.cleanSheetsDef, rules.cleanSheetsDef, "hover:border-blue-500/30 hover:bg-blue-500/5", "text-slate-100")}
                </div>
              </div>

              {/* Midfielder Category (Green Accent) */}
              <div className="p-5 rounded-2xl border border-slate-900 bg-slate-950/20 space-y-4 hover:border-emerald-500/10 transition-colors">
                <h3 className="font-display font-bold text-xs text-emerald-400 flex items-center gap-2 border-b border-slate-900 pb-2.5 uppercase tracking-wider">
                  <Star className="w-4 h-4 text-emerald-400" />
                  Midfielder
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {renderMetricCard("Chances Created", stats.chancesCreated, rules.chancesCreated, "hover:border-emerald-500/40 hover:bg-emerald-500/5", "text-emerald-400")}
                  {renderMetricCard("Interceptions", stats.interceptions, rules.interceptions, "hover:border-emerald-500/30 hover:bg-emerald-500/5", "text-slate-100")}
                  {renderMetricCard("Key Passes", stats.keyPasses, rules.keyPasses, "hover:border-emerald-500/30 hover:bg-emerald-500/5", "text-slate-100")}
                </div>
              </div>

              {/* Attacker Category (Red Accent) */}
              <div className="p-5 rounded-2xl border border-slate-900 bg-slate-950/20 space-y-4 hover:border-rose-500/10 transition-colors">
                <h3 className="font-display font-bold text-xs text-rose-400 flex items-center gap-2 border-b border-slate-900 pb-2.5 uppercase tracking-wider">
                  <Zap className="w-4 h-4 text-rose-400" />
                  Attacker
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {renderMetricCard("Goals", stats.goals, rules.goals, "hover:border-rose-500/40 hover:bg-rose-500/5", "text-rose-400")}
                  {renderMetricCard("Chances Missed", stats.bigChancesMissed, rules.bigChancesMissed, "hover:border-red-500/30 hover:bg-red-500/5", "text-red-400")}
                  {renderMetricCard("Assists", stats.assists, rules.assists, "hover:border-rose-500/30 hover:bg-rose-500/5", "text-slate-100")}
                </div>
              </div>

              {/* Positive Points Section ({+}) */}
              <div className="p-5 rounded-2xl border border-slate-900 bg-slate-950/20 space-y-4 hover:border-teal-500/10 transition-colors md:col-span-2">
                <h3 className="font-display font-bold text-xs text-teal-400 flex items-center gap-2 border-b border-slate-900 pb-2.5 uppercase tracking-wider">
                  <PlusCircle className="w-4 h-4 text-teal-400" />
                  Tournament Match Result & Fairplay Section ({`+`})
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {renderMetricCard("MOTM Award", stats.motm, rules.motm, "hover:border-teal-500/40 hover:bg-teal-500/5", "text-teal-400")}
                  {renderMetricCard("Winning Goal", stats.winningGoals, rules.winningGoals, "hover:border-teal-500/30 hover:bg-teal-500/5", "text-slate-100")}
                  {renderMetricCard("Win. Penalty", stats.winningPenalties, rules.winningPenalties, "hover:border-teal-500/30 hover:bg-teal-500/5", "text-slate-100")}
                  {renderMetricCard("Fair Play Award", stats.fairPlay, rules.fairPlay, "hover:border-teal-500/30 hover:bg-teal-500/5", "text-slate-100")}
                  {renderMetricCard("Team Wins", stats.wins, rules.wins, "hover:border-emerald-500/30 hover:bg-emerald-500/5", "text-emerald-400")}
                  {renderMetricCard("Team Draws", stats.draws, rules.draws, "hover:border-slate-500/30 hover:bg-slate-500/5", "text-slate-300")}
                  {renderMetricCard("Team Losses", stats.losses, rules.losses, "hover:border-slate-800 hover:bg-slate-900/40", "text-slate-500")}
                </div>
              </div>

              {/* Negative Points Section ({-}) */}
              <div className="p-5 rounded-2xl border border-slate-900 bg-slate-950/20 space-y-4 hover:border-red-500/10 transition-colors md:col-span-2">
                <h3 className="font-display font-bold text-xs text-red-400 flex items-center gap-2 border-b border-slate-900 pb-2.5 uppercase tracking-wider">
                  <MinusCircle className="w-4 h-4 text-red-400" />
                  Penalties, Infractions & Misconducts Section ({`-`})
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {renderMetricCard("Foul", stats.fouls, rules.fouls, "hover:border-red-500/30 hover:bg-red-500/5", "text-red-400")}
                  {renderMetricCard("Own Goal", stats.ownGoals, rules.ownGoals, "hover:border-red-500/30 hover:bg-red-500/5", "text-red-400")}
                  {renderMetricCard("Penalty Missed", stats.penaltiesMissed, rules.penaltiesMissed, "hover:border-red-500/30 hover:bg-red-500/5", "text-red-400")}
                  {renderMetricCard("Dissent / Card", stats.dissent, rules.dissent, "hover:border-red-500/30 hover:bg-red-500/5", "text-red-400")}
                </div>
              </div>

              {/* Custom Adjustments Section (Bonus & Minus) */}
              <div className="p-5 rounded-2xl border border-slate-900 bg-slate-950/20 space-y-4 hover:border-violet-500/10 transition-colors md:col-span-2">
                <h3 className="font-display font-bold text-xs text-violet-400 flex items-center gap-2 border-b border-slate-900 pb-2.5 uppercase tracking-wider">
                  <Award className="w-4 h-4 text-violet-400" />
                  Custom Adjustments (Bonus & Minus Points)
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {renderMetricCard("Bonus Points", stats.customBonusPoints || 0, 1, "hover:border-emerald-500/40 hover:bg-emerald-500/5", "text-emerald-400")}
                  {renderMetricCard("Minus Points", stats.customMinusPoints || 0, -1, "hover:border-rose-500/40 hover:bg-rose-500/5", "text-rose-400")}
                </div>
              </div>

            </div>
          </div>

          {/* SUMMARY BANNER */}
          <div className="p-6 rounded-2xl border border-teal-500/20 bg-gradient-to-r from-teal-950/20 via-[#0e1728]/70 to-[#0e1728]/70 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-center sm:text-left">
              <span className="text-xs font-mono text-slate-400 block uppercase tracking-widest">
                Overall Contribution
              </span>
              <h4 className="font-display font-extrabold text-lg text-slate-200 mt-1">
                {activePlayer.name} is ranked #{activePlayer.rank} in Tournament
              </h4>
            </div>
            <div className="text-center sm:text-right">
              <span className="text-3xl font-mono font-black text-emerald-400 tracking-tight">
                {activePlayer.totalPoints}
                <span className="text-sm font-semibold font-sans text-slate-400 ml-1.5 uppercase">pts</span>
              </span>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
