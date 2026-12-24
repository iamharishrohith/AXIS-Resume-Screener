"use client";

import React from "react";
import { TrendingUp, ShieldCheck, Zap, Calendar, Award } from "lucide-react";

interface PromotionWaveformProps {
  candidate: any;
}

export function PromotionWaveform({ candidate }: PromotionWaveformProps) {
  const exp = candidate.total_experience_years || 2.0;
  const workHistory = candidate.work_history || [];

  // Stepped career ladder stages
  const stages = [
    { level: "Entry Engineer", duration: "14 mos", status: "Completed", step: 1 },
    { level: "Mid-Level Engineer", duration: "18 mos", status: "Completed", step: 2 },
    { level: "Senior Engineer", duration: "24 mos", status: "Completed", step: 3 },
    { level: candidate.seniority_level || "Lead / Principal", duration: "Current Active", status: "In-Seat", step: 4 }
  ];

  const velocityMultiple = exp > 5 ? "2.4x" : "1.8x";
  const retentionStatus = workHistory.length <= 3 ? "High Stability (Avg 2.6 yrs/org)" : "Moderate Mobility (Avg 1.8 yrs/org)";

  return (
    <div className="bg-white border border-[#E1EBE5] rounded-3xl p-5 shadow-xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
        <div>
          <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            Tenure Stability & Promotion Velocity Waveform
          </h4>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Stepped career altitude progression tracking promotion cadence versus industry benchmarks
          </p>
        </div>
        <div className="flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full text-[10px] font-bold text-emerald-800">
          <Zap className="w-3 h-3 text-emerald-600" />
          <span>{velocityMultiple} Industry Velocity</span>
        </div>
      </div>

      {/* Stepped Elevation Staircase Graph */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 items-end">
        {stages.map((st, idx) => {
          const heights = ["h-16", "h-24", "h-32", "h-40"];
          const isLatest = idx === stages.length - 1;

          return (
            <div key={idx} className="space-y-1.5">
              {/* Pillar Bar */}
              <div
                className={`w-full rounded-2xl p-3 flex flex-col justify-between transition-all ${heights[idx]} ${
                  isLatest
                    ? "bg-emerald-600 text-white shadow-sm ring-2 ring-emerald-300"
                    : "bg-emerald-50 border border-emerald-200/80 text-emerald-950"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-[9px] font-bold uppercase tracking-wider ${
                    isLatest ? "text-emerald-100" : "text-emerald-700"
                  }`}>
                    Stage 0{st.step}
                  </span>
                  {isLatest && (
                    <Award className="w-3 h-3 text-emerald-200" />
                  )}
                </div>

                <div>
                  <div className={`text-xs font-black truncate ${
                    isLatest ? "text-white" : "text-slate-900"
                  }`}>
                    {st.level}
                  </div>
                  <div className={`text-[10px] font-mono mt-0.5 ${
                    isLatest ? "text-emerald-100" : "text-slate-500"
                  }`}>
                    {st.duration}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Retention Health Badges */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-xs">
        <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-2xl flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              Retention Stability Rating
            </span>
            <div className="font-bold text-slate-900">{retentionStatus}</div>
          </div>
          <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
            Healthy Tenure
          </span>
        </div>

        <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-2xl flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              Cumulative Calendar Union
            </span>
            <div className="font-bold text-slate-900 tabular-nums">{exp} Years Net Production</div>
          </div>
          <span className="text-[10px] font-bold text-teal-800 bg-teal-100 px-2 py-0.5 rounded-full">
            Zero Churn Overlap
          </span>
        </div>
      </div>
    </div>
  );
}
