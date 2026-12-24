"use client";

import React from "react";
import { Zap, TrendingUp, Award } from "lucide-react";

interface ImpactRingsProps {
  score: number;
  skillScore?: number;
  seniorityScore?: number;
}

export function ImpactRings({ score, skillScore = 85, seniorityScore = 80 }: ImpactRingsProps) {
  // Normalize 0-100 to SVG dash offsets
  // Ring 1 (Outer): radius 54, circumference 2 * pi * 54 = 339.29
  // Ring 2 (Middle): radius 42, circumference 2 * pi * 42 = 263.89
  // Ring 3 (Inner): radius 30, circumference 2 * pi * 30 = 188.49
  const r1 = 54;
  const c1 = 2 * Math.PI * r1;
  const offset1 = c1 - (Math.min(Math.max(score, 5), 100) / 100) * c1;

  const r2 = 42;
  const c2 = 2 * Math.PI * r2;
  const offset2 = c2 - (Math.min(Math.max(skillScore, 5), 100) / 100) * c2;

  const r3 = 30;
  const c3 = 2 * Math.PI * r3;
  const offset3 = c3 - (Math.min(Math.max(seniorityScore, 5), 100) / 100) * c3;

  return (
    <div className="bg-white border border-[#E1EBE5] rounded-3xl p-5 shadow-xs flex flex-col sm:flex-row items-center gap-6">
      {/* 3 Concentric Rings */}
      <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 130 130">
          {/* Background track rings */}
          <circle cx="65" cy="65" r={r1} fill="none" stroke="#E1EBE5" strokeWidth="8" />
          <circle cx="65" cy="65" r={r2} fill="none" stroke="#E1EBE5" strokeWidth="8" />
          <circle cx="65" cy="65" r={r3} fill="none" stroke="#E1EBE5" strokeWidth="8" />

          {/* Active Colored Rings */}
          {/* Outer Ring: Emerald Match */}
          <circle
            cx="65"
            cy="65"
            r={r1}
            fill="none"
            stroke="#059669"
            strokeWidth="8"
            strokeDasharray={c1}
            strokeDashoffset={offset1}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
          />
          {/* Middle Ring: Mint Skill Alignment */}
          <circle
            cx="65"
            cy="65"
            r={r2}
            fill="none"
            stroke="#10b981"
            strokeWidth="8"
            strokeDasharray={c2}
            strokeDashoffset={offset2}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out delay-100"
          />
          {/* Inner Ring: Teal Seniority Velocity */}
          <circle
            cx="65"
            cy="65"
            r={r3}
            fill="none"
            stroke="#0d9488"
            strokeWidth="8"
            strokeDasharray={c3}
            strokeDashoffset={offset3}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out delay-200"
          />
        </svg>

        {/* Center Percentage Display */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-xl font-black text-slate-900 tabular-nums tracking-tight">
            {score}%
          </span>
          <span className="text-[9px] font-bold text-emerald-700 uppercase tracking-wider">
            Match
          </span>
        </div>
      </div>

      {/* Ring Legend & Quantified ROI Badges */}
      <div className="flex-1 w-full space-y-2.5">
        <div className="flex items-center justify-between text-xs pb-1 border-b border-slate-100">
          <span className="font-bold text-slate-900">Quantified Candidate ROI & Velocity Rings</span>
          <span className="text-[10px] text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full font-mono font-bold">
            IEEE Calibrated
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {/* Ring 1 Legend */}
          <div className="p-2.5 bg-emerald-50/50 rounded-xl border border-emerald-100">
            <div className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-900 mb-0.5">
              <span className="w-2 h-2 rounded-full bg-emerald-600 shrink-0" />
              <span>Composite Fit</span>
            </div>
            <div className="text-sm font-black text-emerald-700 tabular-nums">{score}%</div>
            <div className="text-[10px] text-slate-500">Multimodal score</div>
          </div>

          {/* Ring 2 Legend */}
          <div className="p-2.5 bg-emerald-50/30 rounded-xl border border-emerald-100">
            <div className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-900 mb-0.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
              <span>Skills Direct</span>
            </div>
            <div className="text-sm font-black text-emerald-600 tabular-nums">{skillScore}%</div>
            <div className="text-[10px] text-slate-500">Core requirements</div>
          </div>

          {/* Ring 3 Legend */}
          <div className="p-2.5 bg-teal-50/40 rounded-xl border border-teal-100">
            <div className="flex items-center gap-1.5 text-[10px] font-bold text-teal-900 mb-0.5">
              <span className="w-2 h-2 rounded-full bg-teal-600 shrink-0" />
              <span>Tenure & Seniority</span>
            </div>
            <div className="text-sm font-black text-teal-700 tabular-nums">{seniorityScore}%</div>
            <div className="text-[10px] text-slate-500">Calendar union</div>
          </div>
        </div>
      </div>
    </div>
  );
}
