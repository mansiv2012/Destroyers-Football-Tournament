import React, { useState } from "react";
import { Cloud, Database, Download, RefreshCw, Server, ShieldAlert, Award } from "lucide-react";
import { Player, PointRules, MatchReport, WeeklyChallenge, Poll } from "../types";

interface SettingsViewProps {
  players: Player[];
  rules: PointRules;
  matches: MatchReport[];
  challenges: WeeklyChallenge[];
  polls: Poll[];
  tournamentId: string;
  setTournamentId: (val: string) => void;
  onRestoreData: (data: {
    players: Player[];
    rules: PointRules;
    matches: MatchReport[];
    challenges: WeeklyChallenge[];
    polls: Poll[];
  }) => void;
  onSync: (tournamentId: string) => Promise<{ success: boolean; message: string }>;
}

export default function SettingsView({
  players,
  rules,
  matches,
  challenges,
  polls,
  tournamentId,
  setTournamentId,
  onRestoreData,
  onSync,
}: SettingsViewProps) {
  const [isSyncing, setIsSyncing] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const handleTournamentIdChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.trim().replace(/\s+/g, "-");
    setTournamentId(val);
  };

  const handleSyncClick = async () => {
    if (!tournamentId) {
      setFeedback({ type: "error", message: "Tournament ID cannot be empty!" });
      return;
    }

    setIsSyncing(true);
    setFeedback(null);
    
    const result = await onSync(tournamentId);
    
    if (result.success) {
      setFeedback({
        type: "success",
        message: result.message,
      });
    } else {
      setFeedback({
        type: "error",
        message: result.message,
      });
    }
    setIsSyncing(false);
  };

  const handleRestore = async () => {
    if (!tournamentId) {
      setFeedback({ type: "error", message: "Tournament ID cannot be empty!" });
      return;
    }

    setIsRestoring(true);
    setFeedback(null);

    try {
      const response = await fetch(`/api/restore/${tournamentId}`);
      const result = await response.json();

      if (response.ok && result.success && result.payload) {
        const { players, rules, matches, challenges, polls } = result.payload;
        onRestoreData({ players, rules, matches, challenges, polls });
        setFeedback({
          type: "success",
          message: "Tournament data restored successfully from Cloud! 💾",
        });
      } else {
        setFeedback({
          type: "error",
          message: result.error || "Failed to restore data from Cloud.",
        });
      }
    } catch (error) {
      setFeedback({
        type: "error",
        message: "Network error occurred while fetching from the Cloud database.",
      });
    } finally {
      setIsRestoring(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in" id="settings-view-container">
      {/* Intro Header */}
      <div className="flex flex-col gap-1.5">
        <h2 className="text-xl font-display font-extrabold text-slate-100 flex items-center gap-2">
          <span>Settings</span>
        </h2>
        <p className="text-xs text-slate-400 font-sans">
          Manage cloud replication, backup database, and perform full-state recovery.
        </p>
      </div>

      {/* Main Settings Card with Gold accents */}
      <div
        className="bg-[#0d1425]/40 border border-amber-500/20 shadow-xl shadow-amber-500/2 rounded-2xl p-6 md:p-8 space-y-6 relative overflow-hidden"
        id="system-management-card"
      >
        {/* Decorative Gold Top Edge Line */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-500/20 via-amber-400 to-amber-500/20"></div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-black text-sm text-slate-100 uppercase tracking-widest flex items-center gap-2">
                SYSTEM MANAGEMENT & RECOVERY
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Active LocalStorage backup and secure Cloud database syncing engine
              </p>
            </div>
          </div>
          <span className="self-start sm:self-center px-2.5 py-1 rounded-full text-[10px] font-mono font-bold tracking-wider uppercase border bg-slate-900 text-teal-400 border-teal-500/20">
            Cloud Engine Online
          </span>
        </div>

        {/* Input for unique tournament ID */}
        <div className="space-y-2">
          <label className="block text-xs font-mono font-bold text-slate-400 uppercase tracking-wider">
            Tournament Database ID Key
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-xs font-mono text-slate-500 select-none">
              DB_KEY:
            </span>
            <input
              type="text"
              value={tournamentId}
              onChange={handleTournamentIdChange}
              placeholder="e.g. road5-championship-2026"
              className="w-full h-12 pl-20 pr-4 bg-[#070c16] border border-slate-800 focus:border-amber-500/40 focus:ring-1 focus:ring-amber-500/20 rounded-xl text-slate-200 font-mono text-xs focus:outline-none transition-all placeholder:text-slate-600"
              required
            />
          </div>
          <p className="text-[10px] text-slate-500 leading-normal">
            * This unique key maps your active tournament records to the Cloud database. Maintain the same key on separate devices/clients to synchronise data.
          </p>
        </div>

        {/* Live Payload Stats Section */}
        <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-3">
          <h4 className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Server className="w-3.5 h-3.5 text-amber-500/70" />
            Active Payload Diagnostics
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="bg-[#0b1220]/50 border border-slate-800/50 p-2.5 rounded-lg text-center">
              <span className="block text-[9px] font-mono text-slate-500 uppercase">Players</span>
              <span className="font-display font-extrabold text-sm text-slate-200">{players.length}</span>
            </div>
            <div className="bg-[#0b1220]/50 border border-slate-800/50 p-2.5 rounded-lg text-center">
              <span className="block text-[9px] font-mono text-slate-500 uppercase">Matches</span>
              <span className="font-display font-extrabold text-sm text-slate-200">{matches.length}</span>
            </div>
            <div className="bg-[#0b1220]/50 border border-slate-800/50 p-2.5 rounded-lg text-center">
              <span className="block text-[9px] font-mono text-slate-500 uppercase">Challenges</span>
              <span className="font-display font-extrabold text-sm text-slate-200">{challenges.length}</span>
            </div>

            <div className="col-span-2 md:col-span-1 bg-[#0b1220]/50 border border-slate-800/50 p-2.5 rounded-lg text-center">
              <span className="block text-[9px] font-mono text-slate-500 uppercase">Status</span>
              <span className="font-mono font-bold text-xs text-emerald-400">Ready</span>
            </div>
          </div>
        </div>

        {/* Action Buttons: Sync & Restore */}
        <div className="flex flex-col sm:flex-row gap-4 pt-2">
          {/* Sync Data to Cloud Button */}
          <button
            onClick={handleSyncClick}
            disabled={isSyncing || isRestoring}
            className={`flex-1 h-13 px-5 rounded-xl text-xs uppercase tracking-wider font-display font-black flex items-center justify-center gap-2.5 transition-all shadow-lg active:scale-[0.98] cursor-pointer ${
              isSyncing
                ? "bg-slate-800 border border-slate-750 text-slate-500 pointer-events-none"
                : "bg-amber-500 hover:bg-amber-600 border border-amber-400 text-slate-950 shadow-amber-500/10"
            }`}
          >
            {isSyncing ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-slate-500" />
                Synchronizing Payload...
              </>
            ) : (
              <>
                Sync Data to Cloud 🔄
              </>
            )}
          </button>

          {/* Cloud Restore Button */}
          <button
            onClick={handleRestore}
            disabled={isSyncing || isRestoring}
            className={`flex-1 h-13 px-5 rounded-xl text-xs uppercase tracking-wider font-display font-black flex items-center justify-center gap-2.5 transition-all shadow-lg active:scale-[0.98] cursor-pointer border ${
              isRestoring
                ? "bg-slate-800 border-slate-750 text-slate-500 pointer-events-none"
                : "bg-slate-900 hover:bg-slate-850 hover:border-slate-700 border-slate-800 text-slate-200 hover:text-white shadow-slate-950/20"
            }`}
          >
            {isRestoring ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-slate-400" />
                Restoring database...
              </>
            ) : (
              <>
                1-Click Cloud Restore 💾
              </>
            )}
          </button>
        </div>

        {/* User feedback messages */}
        {feedback && (
          <div
            className={`p-4 rounded-xl border text-xs font-medium flex items-center gap-3 animate-slide-up ${
              feedback.type === "success"
                ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                : "bg-rose-500/10 border-rose-500/20 text-rose-400"
            }`}
          >
            {feedback.type === "success" ? (
              <div className="w-5 h-5 rounded-full bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-400 shrink-0">
                ✓
              </div>
            ) : (
              <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0" />
            )}
            <p className="flex-1 font-sans">{feedback.message}</p>
            <button
              onClick={() => setFeedback(null)}
              className="text-slate-400 hover:text-slate-200 font-bold px-1 text-sm"
            >
              ×
            </button>
          </div>
        )}

        {/* Safety Warning Panel */}
        <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/15 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h5 className="text-[11px] font-display font-extrabold text-amber-400 uppercase tracking-wider">
              DATA SAFETY WARNING
            </h5>
            <p className="text-[10px] text-slate-400 leading-normal font-sans">
              "1-Click Cloud Restore" completely overwrites your local tournament state arrays (profiles, match reports, challenges, polls, and votes). Ensure you have synchronized your latest work before pulling any backup records.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
