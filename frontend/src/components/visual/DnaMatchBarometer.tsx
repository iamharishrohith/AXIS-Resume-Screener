"use client";

import React from "react";
import { CheckCircle2, AlertCircle, ArrowUpRight, ArrowRight } from "lucide-react";

interface DnaMatchBarometerProps {
  candidate: any;
  opening: any;
}

export function DnaMatchBarometer({ candidate, opening }: DnaMatchBarometerProps) {
  const dimensions = [
    {
      label: "Semantic Vector Alignment",
      roleReq: 70,
      candidateVal: candidate.semantic_score || 80,
      unit: "%"
    },
    {
      label: "Mandatory Skills Coverage",
      roleReq: 75,
      candidateVal: candidate.skill_score || 85,
      unit: "%"
    },
    {
      label: "Tenure & Domain Seniority",
      roleReq: (opening?.min_experience_years || 2) * 20, // normalized to 100
      candidateVal: Math.min((candidate.total_experience_years || 2) * 20, 100),
      rawReq: `${opening?.min_experience_years || 2}y min`,
      rawCand: `${candidate.total_experience_years || 2}y net`
    },
    {
      label: "Academic Rigor (Normalized)",
      roleReq: 65,
      candidateVal: candidate.academic_score || 80,
      rawReq: "6.5 / 10",
      rawCand: `${candidate.education_details?.normalized_cgpa_10 || 8.0} / 10`
    }
  ];

  return (
    <div className="bg-white border border-[#E1EBE5] rounded-3xl p-5 shadow-xs space-y-4">
      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
        <div>
          <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            Candidate Vector vs Requisition Baseline Barometer
          </h4>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Bi-directional surplus & ramp-up gap indicator across core hiring dimensions
          </p>
        </div>
        <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
          Objective Parity
        </span>
      </div>

      <div className="space-y-3.5">
        {dimensions.map((dim, idx) => {
          const delta = Math.round(dim.candidateVal - dim.roleReq);
          const isSurplus = delta >= 0;

          return (
            <div key={idx} className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between font-medium">
                <span className="font-semibold text-slate-800">{dim.label}</span>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-400">
                    Req: {dim.rawReq || `${dim.roleReq}%`} &bull; Cand: {dim.rawCand || `${dim.candidateVal}%`}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-0.5 ${
                    isSurplus
                      ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                      : "bg-amber-100 text-amber-900 border border-amber-200"
                  }`}>
                    {isSurplus ? (
                      <>
                        <ArrowUpRight className="w-3 h-3 text-emerald-600" />
                        <span>+{delta}% Surplus</span>
                      </>
                    ) : (
                      <>
                        <span>{delta}% Ramp Gap</span>
                      </>
                    )}
                  </span>
                </div>
              </div>

              {/* Bi-directional Progress Gauge */}
              <div className="relative h-2.5 w-full bg-slate-100 rounded-full overflow-hidden flex">
                {/* Target Baseline Marker */}
                <div 
                  className="absolute top-0 bottom-0 w-0.5 bg-slate-400 z-10" 
                  style={{ left: `${Math.min(dim.roleReq, 100)}%` }} 
                  title={`Required Bar: ${dim.roleReq}%`}
                />
                
                {/* Candidate Filled Bar */}
                <div
                  className={`h-full rounded-full transition-all duration-700 ease-out ${
                    isSurplus ? "bg-emerald-600" : "bg-amber-500"
                  }`}
                  style={{ width: `${Math.min(dim.candidateVal, 100)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
