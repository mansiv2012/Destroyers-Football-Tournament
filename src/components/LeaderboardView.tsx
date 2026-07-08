import React, { useState } from "react";
import { Player } from "../types";
import { Search, Trophy, ArrowUpDown, Shield, Star, Zap, Swords } from "lucide-react";

interface LeaderboardViewProps {
  players: Player[];
  onSelectPlayer: (id: string) => void;
  onCompareClick?: () => void;
}

type SortField = "totalPoints" | "ppm" | "rank";

export default function LeaderboardView({ players, onSelectPlayer, onCompareClick }: LeaderboardViewProps) {
  const [search, setSearch] = useState("");
  const [sortField, setSortField] = useState<SortField>("ppm");
  const [sortAsc, setSortAsc] = useState(false); // Default descending for points/stats

  // Handle Sort Toggle
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      sortAsc ? setSortAsc(false) : setSortAsc(true);
    } else {
      setSortField(field);
      // Rank defaults to ascending, other metrics to descending
      setSortAsc(field === "rank");
    }
  };

  // Filter & Search Logic
  const filteredPlayers = players.filter((player) => {
    return player.name.toLowerCase().includes(search.toLowerCase());
  });

  // Sorting Logic
  const sortedPlayers = [...filteredPlayers].sort((a, b) => {
    let valA = a[sortField] || 0;
    let valB = b[sortField] || 0;

    if (sortAsc) {
      return valA - valB;
    } else {
      return valB - valA;
    }
  });

  return (
    <div className="space-y-6 animate-fade-in" id="leaderboard-view-container">
      {/* Search and Headers */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5" id="leaderboard-header-section">
        <div>
          <h2 className="text-2xl font-display font-bold text-gray-100 flex items-center gap-2" id="leaderboard-title">
            <Trophy className="text-amber-500 w-6 h-6 animate-pulse" id="leaderboard-trophy-icon" />
            Tournament Leaderboard
          </h2>
          <p className="text-sm text-slate-400 mt-1" id="leaderboard-subtitle">
            Standings computed based on live tactical match reports and scoring rules.
          </p>
        </div>

        {/* Search and Compare */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto" id="leaderboard-controls-wrapper">
          {onCompareClick && (
            <button
              onClick={onCompareClick}
              className="h-10 px-4 rounded-xl border border-teal-500/30 bg-teal-500/10 hover:bg-teal-500/20 text-teal-400 font-display font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg active:scale-95 whitespace-nowrap"
              id="leaderboard-compare-btn"
            >
              <Swords className="w-4.5 h-4.5" />
              Compare Players
            </button>
          )}

          <div className="relative w-full md:w-72" id="search-input-wrapper">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" id="search-icon-inside" />
            <input
              type="text"
              placeholder="Search players..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-10 pl-10 pr-4 bg-[#0d1425]/70 border border-slate-800 rounded-xl text-xs text-gray-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/50 transition-all"
              id="player-search-box"
            />
          </div>
        </div>
      </div>

      {/* Leaderboard Table Grid */}
      <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-[#0d1425]/40 backdrop-blur-md" id="leaderboard-table-container">
        <table className="w-full text-left border-collapse min-w-[700px]" id="leaderboard-data-table">
          <thead>
            <tr className="border-b border-slate-800/80 bg-slate-900/30 text-[10px] font-mono text-slate-400 uppercase tracking-wider" id="table-header-row">
              <th className="py-4 px-6 text-center w-16" id="header-rank">
                <button
                  onClick={() => handleSort("rank")}
                  className="flex items-center gap-1 mx-auto hover:text-teal-400 transition-colors cursor-pointer"
                  id="sort-btn-rank"
                >
                  Rank <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th className="py-4 px-6" id="header-player">Player Info</th>
              <th className="py-4 px-6 text-center" id="header-played">Played</th>
              <th className="py-4 px-6 text-center w-28" id="header-ppm">
                <button
                  onClick={() => handleSort("ppm")}
                  className="flex items-center gap-1 mx-auto hover:text-teal-400 transition-colors cursor-pointer"
                  id="sort-btn-ppm"
                >
                  PPM <ArrowUpDown className="w-3 h-3 text-teal-400/50" />
                </button>
              </th>
              <th className="py-4 px-6 text-right w-32 pr-8" id="header-points">
                <button
                  onClick={() => handleSort("totalPoints")}
                  className="flex items-center gap-1 ml-auto hover:text-emerald-400 transition-colors cursor-pointer"
                  id="sort-btn-points"
                >
                  Points <ArrowUpDown className="w-3 h-3 text-emerald-400/50" />
                </button>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/40" id="table-body-rows">
            {sortedPlayers.length === 0 ? (
              <tr id="empty-results-row">
                <td colSpan={5} className="py-12 text-center text-slate-500 font-mono text-xs" id="empty-results-msg">
                  No active players found matching the search criteria.
                </td>
              </tr>
            ) : (
              sortedPlayers.map((player) => {
                const played = (player.stats.wins || 0) + (player.stats.draws || 0) + (player.stats.losses || 0);

                return (
                  <tr
                    key={player.id}
                    onClick={() => onSelectPlayer(player.id)}
                    className="hover:bg-slate-900/30 transition-all cursor-pointer group"
                    id={`row-${player.id}`}
                  >
                    {/* Rank Badge */}
                    <td className="py-4 px-6 text-center" id={`rank-cell-${player.id}`}>
                      <span
                        className={`inline-flex items-center justify-center w-7 h-7 font-mono font-bold text-xs rounded-lg ${
                          player.rank === 1
                            ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                            : player.rank === 2
                            ? "bg-slate-300/10 text-slate-300 border border-slate-300/20"
                            : player.rank === 3
                            ? "bg-amber-700/10 text-amber-600 border border-amber-700/20"
                            : "text-slate-400 bg-slate-900 border border-slate-800"
                        }`}
                        id={`rank-badge-${player.id}`}
                      >
                        {player.rank}
                      </span>
                    </td>

                    {/* Avatar and Name */}
                    <td className="py-4 px-6" id={`info-cell-${player.id}`}>
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-white bg-gradient-to-br ${player.avatarColor} shadow-sm group-hover:scale-105 transition-transform`} id={`avatar-${player.id}`}>
                          {player.name.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <span className="font-display font-semibold text-sm text-slate-200 group-hover:text-teal-400 transition-colors block" id={`name-${player.id}`}>
                            {player.name}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Played */}
                    <td className="py-4 px-6 text-center text-xs font-mono font-medium text-slate-300" id={`played-${player.id}`}>
                      {played}
                    </td>

                    {/* PPM */}
                    <td className="py-4 px-6 text-center whitespace-nowrap" id={`ppm-cell-${player.id}`}>
                      <span className="inline-block whitespace-nowrap font-mono text-xs font-bold text-teal-400 bg-teal-400/5 border border-teal-500/15 px-2.5 py-1 rounded-lg" id={`ppm-${player.id}`}>
                        {player.ppm !== undefined ? player.ppm.toFixed(2) : "0.00"}
                      </span>
                    </td>

                    {/* Total Points */}
                    <td className="py-4 px-6 text-right pr-8 whitespace-nowrap" id={`points-cell-${player.id}`}>
                      <span className="inline-block whitespace-nowrap font-mono text-sm font-bold text-emerald-400 bg-emerald-400/5 border border-emerald-500/15 px-2.5 py-1 rounded-lg" id={`points-${player.id}`}>
                        {player.totalPoints} pts
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
