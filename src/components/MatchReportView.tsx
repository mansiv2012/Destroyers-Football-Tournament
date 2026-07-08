import React, { useState } from "react";
import { MatchReport, Player } from "../types";
import { Calendar, Shield, Award, Plus, Trophy, Zap, FileText, Sparkles, Star, Trash2 } from "lucide-react";

interface MatchReportViewProps {
  matches: MatchReport[];
  players: Player[];
  isAdminUnlocked?: boolean;
  onDeleteMatch?: (id: string) => void;
  onAddMatchClick?: () => void; // Provided if admin
}

export default function MatchReportView({
  matches,
  players,
  isAdminUnlocked,
  onDeleteMatch,
  onAddMatchClick,
}: MatchReportViewProps) {
  const [expandedMatchId, setExpandedMatchId] = useState<string | null>(
    matches.length > 0 ? matches[0].id : null
  );

  const getPlayerName = (id: string) => {
    return players.find((p) => p.id === id)?.name || id;
  };

  const getPlayerColor = (id: string) => {
    return players.find((p) => p.id === id)?.avatarColor || "from-teal-500 to-cyan-600";
  };

  const getPlayerTeamBadge = (playerId: string, match: MatchReport) => {
    if (match.teamASquad?.includes(playerId)) {
      return (
        <span className="text-[9px] font-mono font-bold text-teal-400 bg-teal-500/10 px-1.5 py-0.5 rounded border border-teal-500/15 uppercase tracking-wide">
          {match.teamA}
        </span>
      );
    }
    if (match.teamBSquad?.includes(playerId)) {
      return (
        <span className="text-[9px] font-mono font-bold text-violet-400 bg-violet-500/10 px-1.5 py-0.5 rounded border border-violet-500/15 uppercase tracking-wide">
          {match.teamB}
        </span>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6 animate-fade-in" id="match-report-viewer-container">
      {/* Header section with broadcast theme */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 text-[9px] font-mono font-bold uppercase tracking-widest bg-teal-500/15 border border-teal-500/30 text-teal-400 rounded">
              Official Archives
            </span>
            <span className="px-2 py-0.5 text-[9px] font-mono font-bold uppercase tracking-widest bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded flex items-center gap-1">
              <Trophy className="w-2.5 h-2.5" /> Live Records
            </span>
          </div>
          <h2 className="text-2xl font-display font-black text-slate-100 flex items-center gap-2.5 mt-1">
            <FileText className="text-teal-400 w-6 h-6" />
            MATCHDAY REPORTS
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-xl">
            Live updates, squad rosters, scoreboard summaries, and Man of the Match awards curated by team managers.
          </p>
        </div>

        {onAddMatchClick && (
          <button
            onClick={onAddMatchClick}
            className="h-10 px-4 bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 font-display font-extrabold text-xs uppercase tracking-wider rounded-xl text-slate-950 shadow-lg shadow-teal-500/10 flex items-center gap-2 active:scale-[0.98] transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 text-slate-950 stroke-[3]" />
            Report New Match
          </button>
        )}
      </div>

      <div className="space-y-6">
        {matches.length === 0 ? (
          <div className="text-center py-16 rounded-2xl border border-dashed border-slate-800 bg-slate-900/10 text-slate-500 font-mono text-xs max-w-lg mx-auto">
            <div className="w-12 h-12 rounded-full bg-slate-900 border border-slate-800/80 flex items-center justify-center mx-auto mb-3">
              <FileText className="w-5 h-5 text-slate-600" />
            </div>
            No official match reports have been published yet for this championship month.
          </div>
        ) : (
          matches.map((match, index) => {
            const isExpanded = expandedMatchId === match.id;
            const matchIndexNumber = matches.length - index;

            return (
              <div
                key={match.id}
                className={`rounded-2xl border transition-all duration-300 overflow-hidden ${
                  isExpanded
                    ? "border-teal-500/30 bg-[#0a0f1d]/90 shadow-[0_12px_40px_rgba(0,0,0,0.5)]"
                    : "border-slate-800/80 bg-[#070c16]/60 hover:border-slate-750/80"
                }`}
              >
                {/* MATCH BROADCAST HEADER BAR */}
                <div
                  onClick={() => setExpandedMatchId(isExpanded ? null : match.id)}
                  className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5 cursor-pointer relative select-none transition-colors hover:bg-slate-900/10"
                >
                  
                  {/* Left Side: Match Title, Date, Tag */}
                  <div className="flex items-center gap-3.5 min-w-[200px]">
                    <div className="w-10 h-10 rounded-xl bg-slate-900/80 border border-slate-800 flex flex-col items-center justify-center text-center">
                      <span className="text-[10px] font-mono text-slate-500 font-bold leading-none">MCH</span>
                      <span className="text-xs font-mono text-teal-400 font-black leading-none mt-0.5">#{matchIndexNumber}</span>
                    </div>
                    <div>
                      <h3 className="font-display font-black text-sm text-slate-200 tracking-tight leading-tight">
                        {match.matchTitle}
                      </h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block font-bold">
                          {match.date}
                        </span>
                        <span className="w-1 h-1 bg-slate-700 rounded-full"></span>
                        <span className="text-[9px] font-mono text-emerald-400 uppercase tracking-widest font-bold">
                          Official
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* CENTER SCOREBOARD (STADIUM DISPLAY STYLE) */}
                  <div className="flex-1 max-w-xl mx-auto w-full">
                    <div className="flex items-center justify-between px-6 py-2.5 rounded-xl bg-slate-950/80 border border-slate-900/80 shadow-inner">
                      
                      {/* Team A Display */}
                      <div className="flex-1 text-right pr-4">
                        <span className="font-display font-black text-xs sm:text-sm text-slate-200 tracking-wide block truncate">
                          {match.teamA}
                        </span>
                      </div>

                      {/* Stadium Glow Score */}
                      <div className="flex items-center gap-3 bg-[#0c1425] border border-slate-800/80 px-4 py-1.5 rounded-xl">
                        <span className="font-mono text-lg sm:text-xl font-black text-teal-400 tracking-tight drop-shadow-[0_0_8px_rgba(20,184,166,0.4)]">
                          {match.scoreA}
                        </span>
                        <span className="text-slate-600 font-bold font-mono text-xs">:</span>
                        <span className="font-mono text-lg sm:text-xl font-black text-teal-400 tracking-tight drop-shadow-[0_0_8px_rgba(20,184,166,0.4)]">
                          {match.scoreB}
                        </span>
                      </div>

                      {/* Team B Display */}
                      <div className="flex-1 text-left pl-4">
                        <span className="font-display font-black text-xs sm:text-sm text-slate-200 tracking-wide block truncate">
                          {match.teamB}
                        </span>
                      </div>

                    </div>
                  </div>

                  {/* Right Side Actions / MOTM Preview */}
                  <div className="flex items-center justify-between lg:justify-end gap-3 lg:min-w-[200px] border-t lg:border-t-0 border-slate-800/50 pt-3 lg:pt-0">
                    {match.motm && (
                      <div className="flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-bold font-display bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-lg">
                        <Trophy className="w-3 h-3 text-amber-400" />
                        <span className="opacity-80">MVP:</span> {getPlayerName(match.motm)}
                      </div>
                    )}
                    <span className="text-[10px] font-mono text-teal-400 uppercase tracking-widest font-extrabold hover:underline">
                      {isExpanded ? "Collapse ▲" : "Expand Details ▼"}
                    </span>
                    {isAdminUnlocked && onDeleteMatch && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteMatch(match.id);
                        }}
                        className="p-1.5 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400 hover:text-rose-300 rounded-lg transition-all cursor-pointer flex items-center justify-center"
                        title="Delete Match Report"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                </div>

                {/* EXPANDED BROADCAST DETAILED VIEW */}
                {isExpanded && (
                  <div className="px-6 pb-6 pt-3 border-t border-slate-800/60 bg-[#080d19]/80 space-y-5 animate-fade-in">
                    
                    {/* MOTM Spotlight Banner */}
                    {match.motm && (
                      <div className="bg-gradient-to-r from-amber-500/10 via-yellow-500/5 to-transparent border border-amber-500/20 p-4 rounded-xl flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-500/20">
                            <Trophy className="w-5 h-5 text-slate-950 stroke-[2.5]" />
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-[10px] font-mono font-bold text-amber-400 uppercase tracking-widest flex items-center gap-1">
                                <Sparkles className="w-3 h-3 animate-pulse" />
                                Man Of The Match Award
                              </span>
                            </div>
                            <h4 className="font-display font-black text-base text-slate-100 tracking-tight mt-0.5">
                              {getPlayerName(match.motm)}
                            </h4>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Squad Lineups Section */}
                    {(match.teamASquad?.length || match.teamBSquad?.length) && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-xl border border-slate-800/80 bg-slate-900/10">
                        {/* Team A Lineup */}
                        <div className="space-y-3">
                          <div className="flex items-center justify-between border-b border-slate-800/50 pb-2">
                            <span className="text-[10px] font-mono font-bold text-teal-400 uppercase tracking-widest block">
                              {match.teamA} Squad
                            </span>
                            <span className="text-[9px] font-mono text-slate-500">
                              {match.teamASquad?.length || 0} Players
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {match.teamASquad?.map(pId => {
                              const name = getPlayerName(pId);
                              return (
                                <div key={pId} className="flex items-center gap-1.5 px-2.5 py-1 text-xs bg-slate-950/60 border border-slate-850 rounded-lg text-slate-300">
                                  <span className="font-semibold">{name}</span>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Team B Lineup */}
                        <div className="space-y-3">
                          <div className="flex items-center justify-between border-b border-slate-800/50 pb-2">
                            <span className="text-[10px] font-mono font-bold text-violet-400 uppercase tracking-widest block">
                              {match.teamB} Squad
                            </span>
                            <span className="text-[9px] font-mono text-slate-500">
                              {match.teamBSquad?.length || 0} Players
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {match.teamBSquad?.map(pId => {
                              const name = getPlayerName(pId);
                              return (
                                <div key={pId} className="flex items-center gap-1.5 px-2.5 py-1 text-xs bg-slate-950/60 border border-slate-850 rounded-lg text-slate-300">
                                  <span className="font-semibold">{name}</span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Bento Box Stats Column Grid */}
                    {(() => {
                      const showScorers = match.scorers.length > 0;
                      const showAssists = match.assists.length > 0;
                      const showCleanSheets = match.cleanSheets.length > 0;

                      const activeCols = (showScorers ? 1 : 0) + (showAssists ? 1 : 0) + (showCleanSheets ? 1 : 0);

                      if (activeCols === 0) return null;

                      const gridClass = activeCols === 3 
                        ? "grid-cols-1 md:grid-cols-3" 
                        : activeCols === 2 
                        ? "grid-cols-1 md:grid-cols-2" 
                        : "grid-cols-1";

                      return (
                        <div className={`grid ${gridClass} gap-4`}>
                          {/* Column 1: Goalscorers */}
                          {showScorers && (
                            <div className="p-4 rounded-xl border border-slate-800/80 bg-slate-900/35 space-y-3">
                              <div className="flex items-center justify-between border-b border-slate-800/50 pb-2">
                                <h4 className="text-[10px] font-mono font-bold text-rose-400 uppercase tracking-widest flex items-center gap-1.5">
                                  <Zap className="w-3.5 h-3.5 text-rose-500" />
                                  Goalscorers
                                </h4>
                                <span className="text-[9px] font-mono text-slate-500">
                                  Total: {match.scorers.reduce((acc, curr) => acc + curr.goals, 0)}
                                </span>
                              </div>

                              <div className="space-y-2">
                                {match.scorers.map((scorer) => {
                                  const name = getPlayerName(scorer.playerId);
                                  const color = getPlayerColor(scorer.playerId);

                                  return (
                                    <div
                                      key={scorer.playerId}
                                      className="flex items-center justify-between text-xs bg-slate-950/40 p-2.5 rounded-lg border border-slate-850"
                                    >
                                      <div className="flex items-center gap-2">
                                        <div className={`w-5 h-5 rounded-md text-[9px] font-black text-white flex items-center justify-center bg-gradient-to-br ${color}`}>
                                          {name.substring(0, 2).toUpperCase()}
                                        </div>
                                        <span className="font-semibold text-slate-200 font-display">{name}</span>
                                      </div>
                                      <span className="font-mono font-black text-[10px] text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/15">
                                        {scorer.goals} {scorer.goals === 1 ? "GOAL" : "GOALS"}
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {/* Column 2: Assist Playmakers */}
                          {showAssists && (
                            <div className="p-4 rounded-xl border border-slate-800/80 bg-slate-900/35 space-y-3">
                              <div className="flex items-center justify-between border-b border-slate-800/50 pb-2">
                                <h4 className="text-[10px] font-mono font-bold text-violet-400 uppercase tracking-widest flex items-center gap-1.5">
                                  <Award className="w-3.5 h-3.5 text-violet-400" />
                                  Assist Playmakers
                                </h4>
                                <span className="text-[9px] font-mono text-slate-500">
                                  Total: {match.assists.reduce((acc, curr) => acc + curr.count, 0)}
                                </span>
                              </div>

                              <div className="space-y-2">
                                {match.assists.map((assist) => {
                                  const name = getPlayerName(assist.playerId);
                                  const color = getPlayerColor(assist.playerId);

                                  return (
                                    <div
                                      key={assist.playerId}
                                      className="flex items-center justify-between text-xs bg-slate-950/40 p-2.5 rounded-lg border border-slate-850"
                                    >
                                      <div className="flex items-center gap-2">
                                        <div className={`w-5 h-5 rounded-md text-[9px] font-black text-white flex items-center justify-center bg-gradient-to-br ${color}`}>
                                          {name.substring(0, 2).toUpperCase()}
                                        </div>
                                        <span className="font-semibold text-slate-200 font-display">{name}</span>
                                      </div>
                                      <span className="font-mono font-black text-[10px] text-violet-400 bg-violet-400/10 px-2 py-0.5 rounded border border-violet-500/15">
                                        {assist.count} {assist.count === 1 ? "ASSIST" : "ASSISTS"}
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {/* Column 3: Defensive Cleans */}
                          {showCleanSheets && (
                            <div className="p-4 rounded-xl border border-slate-800/80 bg-slate-900/35 space-y-3">
                              <div className="flex items-center justify-between border-b border-slate-800/50 pb-2">
                                <h4 className="text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-1.5">
                                  <Shield className="w-3.5 h-3.5 text-emerald-400" />
                                  Defensive Cleans
                                </h4>
                                <span className="text-[9px] font-mono text-slate-500">
                                  Total: {match.cleanSheets.length}
                                </span>
                              </div>

                              <div className="space-y-2">
                                {match.cleanSheets.map((playerId) => {
                                  const name = getPlayerName(playerId);
                                  const color = getPlayerColor(playerId);

                                  return (
                                    <div
                                      key={playerId}
                                      className="flex items-center justify-between text-xs bg-slate-950/40 p-2.5 rounded-lg border border-slate-850"
                                    >
                                      <div className="flex items-center gap-2">
                                        <div className={`w-5 h-5 rounded-md text-[9px] font-black text-white flex items-center justify-center bg-gradient-to-br ${color}`}>
                                          {name.substring(0, 2).toUpperCase()}
                                        </div>
                                        <span className="font-semibold text-slate-200 font-display">{name}</span>
                                      </div>
                                      <span className="font-mono font-black text-[9px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/15 flex items-center gap-1">
                                        <Star className="w-2.5 h-2.5 fill-emerald-400 text-emerald-400 stroke-[3]" />
                                        CLEAN SHEET
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })()}

                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

