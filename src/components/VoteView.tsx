import React, { useState } from "react";
import { Player, Poll } from "../types";
import { Vote, Check, ThumbsUp, BarChart2, Star, AlertCircle, RefreshCw } from "lucide-react";

interface VoteViewProps {
  players: Player[];
  polls: Poll[];
  onUpdatePolls: (updated: Poll[]) => void;
}

export default function VoteView({ players, polls, onUpdatePolls }: VoteViewProps) {
  const activePolls = polls.filter((p) => p.isActive);
  const [selectedPollId, setSelectedPollId] = useState<string>(activePolls[0]?.id || "");
  const [selectedOptionId, setSelectedOptionId] = useState<string>("");
  const [hasVotedPollIds, setHasVotedPollIds] = useState<string[]>(() => {
    const saved = localStorage.getItem("road5_voted_polls");
    return saved ? JSON.parse(saved) : [];
  });

  const activePoll = polls.find((p) => p.id === selectedPollId) || activePolls[0];

  const handleCastVote = (pollId: string, optionId: string) => {
    if (!optionId) return;

    const updatedPolls = polls.map((p) => {
      if (p.id === pollId) {
        return {
          ...p,
          options: p.options.map((opt) => {
            if (opt.id === optionId) {
              return { ...opt, votes: opt.votes + 1 };
            }
            return opt;
          }),
        };
      }
      return p;
    });

    onUpdatePolls(updatedPolls);

    const nextVoted = [...hasVotedPollIds, pollId];
    setHasVotedPollIds(nextVoted);
    localStorage.setItem("road5_voted_polls", JSON.stringify(nextVoted));
    setSelectedOptionId("");
  };

  const handleVoteAgain = (pollId: string) => {
    const nextVoted = hasVotedPollIds.filter((id) => id !== pollId);
    setHasVotedPollIds(nextVoted);
    localStorage.setItem("road5_voted_polls", JSON.stringify(nextVoted));
  };

  return (
    <div className="space-y-8 animate-fade-in" id="vote-view-container">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h2 className="text-2xl font-display font-bold text-gray-100 flex items-center gap-2" id="vote-header-title">
            <Vote className="text-teal-400 w-6 h-6 animate-pulse" />
            Cast Your Vote
          </h2>
          <p className="text-sm text-slate-400 mt-1" id="vote-header-subtitle">
            Voice your opinion on current matches, outstanding players, and tournaments!
          </p>
        </div>
      </div>

      {activePolls.length === 0 ? (
        <div className="p-12 text-center rounded-2xl border border-slate-800 bg-[#0d1425]/40 max-w-2xl mx-auto space-y-4" id="no-active-polls-card">
          <div className="w-16 h-16 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto text-slate-500">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h3 className="font-display font-bold text-lg text-slate-200">No Active Polls</h3>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            The tournament coordinators haven't published any active voting polls for this matchday. Please check back later during or after the matches!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Poll Selection / Info */}
          <div className="lg:col-span-1 space-y-4">
            <div className="p-5 rounded-2xl border border-slate-800 bg-[#0d1425]/40 space-y-4">
              <h3 className="font-display font-bold text-sm text-slate-300 uppercase tracking-wider font-mono">
                Active Ballots
              </h3>
              <div className="space-y-2.5" id="active-poll-selectors">
                {activePolls.map((poll) => {
                  const isSelected = poll.id === (activePoll?.id || "");
                  const userVoted = hasVotedPollIds.includes(poll.id);
                  const totalPollVotes = poll.options.reduce((sum, o) => sum + o.votes, 0);

                  return (
                    <button
                      key={poll.id}
                      onClick={() => {
                        setSelectedPollId(poll.id);
                        setSelectedOptionId("");
                      }}
                      className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer flex flex-col gap-1.5 ${
                        isSelected
                          ? "bg-teal-500/10 border-teal-500/40 shadow-lg shadow-teal-950/20"
                          : "bg-[#070b14]/50 border-slate-800/80 hover:bg-[#0c1322] hover:border-slate-700"
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className="font-display font-bold text-sm text-slate-200 line-clamp-1">
                          {poll.title}
                        </span>
                        {userVoted && (
                          <span className="text-[10px] bg-teal-500/25 text-teal-300 font-mono px-1.5 py-0.5 rounded">
                            Voted
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed font-sans">
                        {poll.description}
                      </p>
                      <div className="flex items-center gap-2 mt-1 text-[10px] text-slate-500 font-mono">
                        <span>{poll.options.length} Nominees</span>
                        <span>•</span>
                        <span>{totalPollVotes} total votes</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-5 rounded-2xl border border-slate-800 bg-[#0d1425]/20 text-xs text-slate-500 font-mono leading-relaxed" id="vote-notice">
              <p>* Every user can submit one vote per ballot. No login required. Results sync dynamically across live client screens.</p>
            </div>
          </div>

          {/* Active Poll Ballot and Live Leaderboard */}
          <div className="lg:col-span-2 space-y-6">
            {activePoll && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="poll-details-card">
                {/* Voting Box */}
                <div className="p-6 rounded-2xl border border-slate-800 bg-[#0d1425]/40 flex flex-col justify-between">
                  <div>
                    <h3 className="font-display font-extrabold text-lg text-slate-100 mb-2">
                      {activePoll.title}
                    </h3>
                    <p className="text-xs text-slate-400 leading-relaxed mb-6 font-sans">
                      {activePoll.description}
                    </p>

                    {hasVotedPollIds.includes(activePoll.id) ? (
                      <div className="p-6 rounded-xl bg-teal-500/5 border border-teal-500/20 text-center space-y-4">
                        <div className="w-12 h-12 rounded-full bg-teal-500/10 border border-teal-500/20 flex items-center justify-center mx-auto text-teal-400">
                          <Check className="w-6 h-6 animate-scale-in" />
                        </div>
                        <div className="space-y-1">
                          <h4 className="font-display font-bold text-teal-400">Thank You For Voting!</h4>
                          <p className="text-xs text-slate-400 leading-relaxed font-sans">
                            Your ballot has been successfully tallied. View real-time standings on the right side.
                          </p>
                        </div>
                        <button
                          onClick={() => handleVoteAgain(activePoll.id)}
                          className="w-full mt-2 h-9 border border-teal-500/20 bg-teal-500/5 hover:bg-teal-500/10 text-teal-400 font-display font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-95"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          Change Vote / Vote Again
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <label className="block text-xs font-mono font-bold text-slate-400 uppercase tracking-wider mb-2">
                          Select your option:
                        </label>
                        <div className="space-y-2 max-h-64 overflow-y-auto pr-1 custom-scrollbar">
                          {activePoll.options.map((opt) => {
                            const isSelected = selectedOptionId === opt.id;
                            return (
                              <button
                                key={opt.id}
                                onClick={() => setSelectedOptionId(opt.id)}
                                className={`w-full text-left px-4 py-3 rounded-xl border text-xs font-display font-semibold transition-all cursor-pointer flex items-center justify-between ${
                                  isSelected
                                    ? "bg-teal-500/15 border-teal-500 text-teal-300"
                                    : "bg-slate-900/50 border-slate-800 text-slate-300 hover:bg-slate-900 hover:border-slate-700"
                                }`}
                              >
                                <span>{opt.name}</span>
                                <div className={`w-4 h-4 rounded-full border flex items-center justify-center transition-all ${
                                  isSelected ? "border-teal-400 bg-teal-500/20 text-teal-400" : "border-slate-700"
                                }`}>
                                  {isSelected && <div className="w-2 h-2 rounded-full bg-teal-400" />}
                                </div>
                              </button>
                            );
                          })}
                        </div>

                        <button
                          onClick={() => handleCastVote(activePoll.id, selectedOptionId)}
                          disabled={!selectedOptionId}
                          className="w-full h-11 bg-teal-500 hover:bg-teal-600 disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed font-display font-bold rounded-xl text-white shadow-lg shadow-teal-500/10 active:scale-[0.98] transition-all flex items-center justify-center gap-2 mt-4"
                        >
                          <Vote className="w-4 h-4" />
                          Submit Ballot
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Tally Chart Box */}
                <div className="p-6 rounded-2xl border border-slate-800 bg-[#0d1425]/40 flex flex-col justify-between">
                  <div>
                    <h3 className="font-display font-extrabold text-md text-slate-100 mb-4 flex items-center gap-2">
                      <BarChart2 className="w-4.5 h-4.5 text-teal-400 animate-pulse" />
                      Live Standings
                      <span className="text-[10px] font-mono text-slate-400 ml-auto bg-slate-950 border border-slate-850 px-2 py-0.5 rounded">
                        Total: {activePoll.options.reduce((sum, o) => sum + o.votes, 0)} votes
                      </span>
                    </h3>

                    <div className="space-y-4 max-h-72 overflow-y-auto pr-1 custom-scrollbar">
                      {(() => {
                        const totalVotes = activePoll.options.reduce((sum, o) => sum + o.votes, 0);
                        const sortedOptions = [...activePoll.options].sort((a, b) => b.votes - a.votes);

                        return sortedOptions.map((opt, idx) => {
                          const pct = totalVotes > 0 ? (opt.votes / totalVotes) * 100 : 0;
                          return (
                            <div key={opt.id} className="space-y-1.5 animate-fade-in">
                              <div className="flex justify-between items-center text-xs">
                                <div className="flex items-center gap-2">
                                  <span className="text-[10px] font-mono font-bold text-slate-500 w-3.5">
                                    #{idx + 1}
                                  </span>
                                  <span className="font-semibold text-slate-200">{opt.name}</span>
                                  {idx === 0 && opt.votes > 0 && (
                                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                                  )}
                                </div>
                                <span className="font-mono text-slate-300 text-[11px] font-semibold">
                                  {opt.votes} votes ({pct.toFixed(0)}%)
                                </span>
                              </div>

                              <div className="h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-900">
                                <div
                                  style={{ width: `${pct}%` }}
                                  className="h-full rounded-full bg-gradient-to-r from-teal-500 to-emerald-400 shadow-[0_0_8px_rgba(20,184,166,0.2)] transition-all duration-1000"
                                ></div>
                              </div>
                            </div>
                          );
                        });
                      })()}
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-800/60 text-[10px] font-mono text-slate-500 text-center font-sans">
                    📊 Tally updates instantly as soon as users submit their choices.
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
