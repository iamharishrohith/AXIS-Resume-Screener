"use client";

import React from "react";
import { Compass, Users, Target, ShieldCheck } from "lucide-react";

interface OwnershipCompassProps {
  candidate: any;
}

export function OwnershipCompass({ candidate }: OwnershipCompassProps) {
  const exp = candidate.total_experience_years || 2.0;
  const isLead = ["lead", "principal", "staff", "senior"].some(l => (candidate.seniority_level || "").toLowerCase().includes(l));
  const hackathons = candidate.hackathons?.length || 0;

  // X-Axis: 0 (Solo IC) to 100 (Team Multiplier)
  // Y-Axis: 0 (Tactical Execution) to 100 (High Strategic Scope)
  let posX = Math.min(Math.max(exp * 3.5 + (isLead ? 25 : 10), 20), 80);
  let posY = Math.min(Math.max(exp * 4.5 + (isLead ? 30 : 15) + (hackathons * 5), 25), 88);

  // Determine Quadrant Label
  let quadrantLabel = "Staff / Principal Systems Architect";
  let quadrantSummary = "High strategic architecture scope with deep individual system execution.";

  if (posX > 55 && posY > 55) {
    quadrantLabel = "Engineering Leadership & Team Multiplier";
    quadrantSummary = "High strategic architecture with strong mentoring and team delegation.";
  } else if (posX <= 50 && posY <= 50) {
    quadrantLabel = "Independent Core Executioner";
    quadrantSummary = "Deep focus on solo feature delivery, code completion, and direct implementation.";
  } else if (posX > 50 && posY <= 50) {
    quadrantLabel = "Tactical Team Orchestrator";
    quadrantSummary = "Agile sprint driver, code reviewer, and delivery coordinator.";
  }

  return (
    <div className="bg-white border border-[#E1EBE5] rounded-3xl p-5 shadow-xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
        <div>
          <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            Autonomy vs Team Multiplier Ownership Compass
          </h4>
          <p className="text-[11px] text-slate-500 mt-0.5">
            2D coordinate projection mapping execution autonomy versus organizational leverage
          </p>
        </div>
        <div className="flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full text-[10px] font-bold text-emerald-800">
          <Compass className="w-3 h-3 text-emerald-600" />
          <span>{quadrantLabel}</span>
        </div>
      </div>

      {/* 2D Quadrant Coordinate Plane */}
      <div className="relative w-full h-56 bg-slate-50/70 border border-slate-200/90 rounded-2xl p-4 overflow-hidden flex items-center justify-center">
        {/* Horizontal & Vertical Crosshair Axes */}
        <div className="absolute left-0 right-0 top-1/2 h-px bg-slate-300 border-dashed" />
        <div className="absolute top-0 bottom-0 left-1/2 w-px bg-slate-300 border-dashed" />

        {/* Quadrant Watermark Labels */}
        <span className="absolute top-3 left-4 text-[9px] font-bold text-slate-400 uppercase tracking-wider">
          Staff / Principal Architect
        </span>
        <span className="absolute top-3 right-4 text-[9px] font-bold text-slate-400 uppercase tracking-wider text-right">
          Engineering Leadership
        </span>
        <span className="absolute bottom-3 left-4 text-[9px] font-bold text-slate-400 uppercase tracking-wider">
          Solo Core Executioner
        </span>
        <span className="absolute bottom-3 right-4 text-[9px] font-bold text-slate-400 uppercase tracking-wider text-right">
          Sprint Orchestrator
        </span>

        {/* Axis Direction Indicators */}
        <span className="absolute top-1.5 left-1/2 -translate-x-1/2 text-[9px] font-bold text-emerald-800 bg-emerald-100/70 px-2 py-0.2 rounded-full">
          ▲ Strategic Scope
        </span>
        <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 text-[9px] font-bold text-slate-500 bg-white px-2 py-0.2 rounded-full border border-slate-200">
          ▼ Tactical Execution
        </span>
        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[9px] font-bold text-slate-500 bg-white px-1.5 py-0.2 rounded-full border border-slate-200">
          ◀ Solo IC
        </span>
        <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[9px] font-bold text-slate-500 bg-white px-1.5 py-0.2 rounded-full border border-slate-200">
          Team Multiplier ▶
        </span>

        {/* Candidate Beacon Dot */}
        <div
          className="absolute z-20 -translate-x-1/2 -translate-y-1/2 transition-all duration-1000 ease-out cursor-pointer group"
          style={{ left: `${posX}%`, bottom: `${posY}%` }}
        >
          {/* Pulsing Aura */}
          <div className="w-8 h-8 rounded-full bg-emerald-500/20 animate-ping absolute -inset-1" />
          <div className="w-6 h-6 rounded-full bg-emerald-600 border-2 border-white shadow-md flex items-center justify-center text-white text-[9px] font-bold relative">
            ★
          </div>

          {/* Micro Tooltip */}
          <div className="hidden group-hover:block absolute bottom-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] font-semibold px-2 py-1 rounded-md whitespace-nowrap shadow-lg z-30">
            {candidate.applicant_metadata?.full_name || "Candidate"} &bull; ({posX}%, {posY}%)
          </div>
        </div>
      </div>

      <div className="p-3 bg-emerald-50/50 rounded-2xl border border-emerald-100 text-xs text-slate-600 flex items-center justify-between">
        <div className="space-y-0.5">
          <span className="font-bold text-emerald-950">Quadrant Diagnosis: {quadrantLabel}</span>
          <p className="text-[11px] text-emerald-800">{quadrantSummary}</p>
        </div>
        <span className="text-[10px] font-mono font-bold text-emerald-700 bg-white border border-emerald-200 px-2.5 py-1 rounded-lg shrink-0">
          X:{posX} &bull; Y:{posY}
        </span>
      </div>
    </div>
  );
}
