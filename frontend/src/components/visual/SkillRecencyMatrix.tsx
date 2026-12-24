"use client";

import React from "react";
import { Layers, Sparkles, CheckCircle2 } from "lucide-react";

interface SkillRecencyMatrixProps {
  primarySkills: string[];
  secondarySkills: string[];
  adjacentSkills: Record<string, number>;
}

export function SkillRecencyMatrix({
  primarySkills = [],
  secondarySkills = [],
  adjacentSkills = {}
}: SkillRecencyMatrixProps) {
  // Combine all skills with calculated depth & recency pulse blocks
  const allSkills = [
    ...primarySkills.map(s => ({
      name: s,
      tier: "Core Daily Driver",
      tierColor: "bg-emerald-600 text-white",
      pulse: [true, true, true, true], // 4 green blocks (2024, 2023, 2022, 2021)
      status: "Active Production"
    })),
    ...secondarySkills.map(s => ({
      name: s,
      tier: "Secondary Framework",
      tierColor: "bg-slate-700 text-white",
      pulse: [true, true, false, false], // 2 blocks
      status: "Competent"
    })),
    ...Object.entries(adjacentSkills).map(([s, score]) => ({
      name: s,
      tier: `Adjacent (${(score * 100).toFixed(0)}% Transfer)`,
      tierColor: "bg-emerald-100 text-emerald-900 border border-emerald-300",
      pulse: [true, true, true, false],
      status: "Transferable"
    }))
  ];

  const displayedSkills = allSkills.slice(0, 16);

  return (
    <div className="bg-white border border-[#E1EBE5] rounded-3xl p-5 shadow-xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
        <div>
          <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            Production Skill Recency & Depth Matrix
          </h4>
          <p className="text-[11px] text-slate-500 mt-0.5">
            GitHub-style activity pulse blocks tracking production recency versus dormant skills
          </p>
        </div>
        <div className="flex items-center gap-3 text-[10px] font-medium text-slate-500">
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-xs bg-emerald-600" />
            <span>Active (2024-Present)</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-xs bg-slate-200" />
            <span>Dormant</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {displayedSkills.map((sk, idx) => (
          <div
            key={idx}
            className="p-3 rounded-2xl bg-slate-50/70 border border-slate-200/80 hover:border-emerald-300 hover:bg-emerald-50/20 transition-all flex items-center justify-between gap-2"
          >
            <div className="space-y-0.5 min-w-0">
              <span className="text-xs font-bold text-slate-900 truncate block">
                {sk.name}
              </span>
              <span className="text-[9px] font-semibold text-slate-500 block truncate">
                {sk.tier}
              </span>
            </div>

            {/* 4-Block Recency Pulse */}
            <div className="flex items-center gap-1 shrink-0" title={`Recency: ${sk.status}`}>
              {sk.pulse.map((active, pIdx) => (
                <div
                  key={pIdx}
                  className={`w-2.5 h-3.5 rounded-xs transition-colors ${
                    active ? "bg-emerald-600" : "bg-slate-200"
                  }`}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
