import React from "react";
import { PointRules } from "../types";
import { Shield, Zap, PlusCircle, MinusCircle, Star, Award } from "lucide-react";

interface PointsSystemViewProps {
  rules: PointRules;
}

export default function PointsSystemView({ rules }: PointsSystemViewProps) {
  // Group rules logically for display
  const categories = [
    {
      title: "Goalkeeping (GK)",
      icon: Shield,
      color: "border-yellow-500/20 text-yellow-400 bg-yellow-500/5",
      badgeColor: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
      items: [
        { name: "Clean Sheet (GK)", value: rules.cleanSheetsGK, desc: "Awarded to keeper for playing complete match without conceding" },
        { name: "Save", value: rules.saves, desc: "Awarded for every shot on target stopped by goalkeeper" },
        { name: "Penalty Save", value: rules.penaltySaves, desc: "Saves made during standard play or penalty shootouts" },
        { name: "Goal Conceded", value: rules.goalsConceded, desc: "Deduction for every goal entered in keeper's net" },
      ],
    },
    {
      title: "Defending (DEF)",
      icon: Shield,
      color: "border-blue-500/20 text-blue-400 bg-blue-500/5",
      badgeColor: "bg-blue-500/10 text-blue-400 border-blue-500/20",
      items: [
        { name: "Tackle", value: rules.tackles, desc: "Successful challenges dispossessing opponents cleanly" },
        { name: "Clearance", value: rules.clearances, desc: "Kicking/heading ball out of danger zone under pressure" },
        { name: "Block", value: rules.blocks, desc: "Stopping shots or critical passes with body positioning" },
        { name: "Clean Sheet (Defender)", value: rules.cleanSheetsDef, desc: "Awarded to defenders for playing without conceding any goals" },
      ],
    },
    {
      title: "Midfield (MID)",
      icon: Star,
      color: "border-emerald-500/20 text-emerald-400 bg-emerald-500/5",
      badgeColor: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
      items: [
        { name: "Chance Created", value: rules.chancesCreated, desc: "A pass or action leading to a shot on target" },
        { name: "Interception", value: rules.interceptions, desc: "Interception of opposition passes cleanly" },
        { name: "Key Pass", value: rules.keyPasses, desc: "Passes directly creating scoring opportunities" },
      ],
    },
    {
      title: "Attacking (ATT)",
      icon: Zap,
      color: "border-rose-500/20 text-rose-400 bg-rose-500/5",
      badgeColor: "bg-rose-500/10 text-rose-400 border-rose-500/20",
      items: [
        { name: "Goal Scored", value: rules.goals, desc: "Goal scored cleanly during play" },
        { name: "Assist", value: rules.assists, desc: "Final pass or contribution directly leading to goal" },
        { name: "Big Chance Missed", value: rules.bigChancesMissed, desc: "Deduction for clear scoring opportunities missed" },
      ],
    },
    {
      title: "Match Outcome & Fair Play",
      icon: PlusCircle,
      color: "border-teal-500/20 text-teal-400 bg-teal-500/5",
      badgeColor: "bg-teal-500/10 text-teal-400 border-teal-500/20",
      items: [
        { name: "Man of the Match (MOTM)", value: rules.motm, desc: "Official best player designation award" },
        { name: "Winning Goal Bonus", value: rules.winningGoals, desc: "Scoring the goal that breaks tie and wins match" },
        { name: "Win Penalty", value: rules.winningPenalties, desc: "Winning or scoring a game-winning penalty kick" },
        { name: "Fair Play Award", value: rules.fairPlay, desc: "Displaying immaculate sportsmanship and respect" },
        { name: "Match Won", value: rules.wins, desc: "Points awarded to all players of the winning squad" },
        { name: "Match Drawn", value: rules.draws, desc: "Points awarded to both squads for a tied finish" },
        { name: "Match Lost", value: rules.losses, desc: "Points awarded for playing but losing match" },
      ],
    },
    {
      title: "Discipline & Penalties",
      icon: MinusCircle,
      color: "border-red-500/20 text-red-400 bg-red-500/5",
      badgeColor: "bg-red-500/10 text-red-400 border-red-500/20",
      items: [
        { name: "Foul Committed", value: rules.fouls, desc: "General physical fouls recorded by referee" },
        { name: "Own Goal", value: rules.ownGoals, desc: "Conceding into own net by mistake" },
        { name: "Penalty Missed", value: rules.penaltiesMissed, desc: "Missing penalty shot on net" },
        { name: "Dissent / Argue", value: rules.dissent, desc: "Arguing with referee, dissent, or yellow cards" },
      ],
    },
    {
      title: "Manual Point Adjustments",
      icon: Award,
      color: "border-violet-500/20 text-violet-400 bg-violet-500/5",
      badgeColor: "bg-violet-500/10 text-violet-400 border-violet-500/20",
      items: [
        { name: "Custom Bonus Points", value: 1, desc: "Direct flat addition to player's total cumulative points" },
        { name: "Custom Minus Points", value: -1, desc: "Direct flat subtraction from player's total cumulative points" },
      ],
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h2 className="text-2xl font-display font-bold text-gray-100 flex items-center gap-2">
            <Star className="w-6 h-6 text-teal-400" />
            Tournament Point System
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Rules and point allocations for players in the DESTROYERS FOOTBALL TOURNAMENT.
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-teal-500/5 border border-teal-500/20 text-xs font-mono text-teal-400">
          <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse"></span>
          ACTIVE CHAMPIONSHIP SETTINGS
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {categories.map((cat, idx) => {
          const Icon = cat.icon;
          return (
            <div
              key={idx}
              className={`p-6 rounded-2xl border ${cat.color} bg-[#0c1424]/40 flex flex-col justify-between`}
            >
              <div>
                <div className="flex items-center gap-2.5 mb-4 border-b border-slate-800 pb-3">
                  <Icon className="w-5 h-5" />
                  <h3 className="font-display font-bold text-lg text-slate-200">{cat.title}</h3>
                </div>

                <div className="space-y-4">
                  {cat.items.map((item, itemIdx) => {
                    const isNegative = item.value < 0;
                    const displayValue = item.value > 0 ? `+${item.value}` : item.value;

                    return (
                      <div
                        key={itemIdx}
                        className="flex items-start justify-between gap-4 p-2.5 rounded-xl hover:bg-[#11192b]/30 transition-all group"
                      >
                        <div className="flex-1">
                          <h4 className="text-sm font-semibold text-gray-100 group-hover:text-teal-400 transition-colors">
                            {item.name}
                          </h4>
                          <p className="text-xs text-slate-400 mt-0.5 line-clamp-2">
                            {item.desc}
                          </p>
                        </div>
                        <div className="flex items-center">
                          <span
                            className={`px-2.5 py-1 text-xs font-mono font-bold rounded-lg border ${
                              isNegative
                                ? "bg-red-500/10 text-red-400 border-red-500/20"
                                : item.value === 0
                                ? "bg-slate-800 text-slate-400 border-slate-700/50"
                                : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                            }`}
                          >
                            {displayValue} pts
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
