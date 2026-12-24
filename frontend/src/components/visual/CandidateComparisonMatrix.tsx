"use client";

import React from "react";
import { 
  CheckCircle2, XCircle, TrendingUp, Zap, Award, Briefcase, 
  ChevronRight, ArrowRight, Check, Sparkles 
} from "lucide-react";

interface CandidateComparisonMatrixProps {
  candidates: any[];
  opening: any;
  shortlistStatus: Record<string, boolean>;
  selectedCandidateId?: string | null;
  onSelectCandidate: (candidate: any) => void;
  onToggleShortlist: (candId: string) => void;
}

export function CandidateComparisonMatrix({
  candidates = [],
  opening,
  shortlistStatus,
  selectedCandidateId,
  onSelectCandidate,
  onToggleShortlist
}: CandidateComparisonMatrixProps) {
  const minExp = opening?.min_experience_years || 2;
  const rawSkills = opening?.must_have_skills;
  const mandatorySkills: string[] = Array.isArray(rawSkills)
    ? rawSkills.map((s: any) => String(s).trim().toLowerCase()).filter(Boolean)
    : typeof rawSkills === "string"
    ? rawSkills.split(",").map((s: string) => s.trim().toLowerCase()).filter(Boolean)
    : [];

  if (candidates.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      {/* Visual Comparative Header Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center text-xs font-bold shadow-2xs">
            <TrendingUp className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Comparative Candidate Benchmark Board
            </h3>
            <p className="text-[11px] text-slate-500">
              Visual side-by-side evaluation against {minExp}y min experience & {mandatorySkills.length} mandatory skills
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-[11px] text-slate-400 font-semibold">Opening Targets:</span>
          <span className="text-[11px] font-bold text-slate-700 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-md">
            Min {minExp}+ Yrs Exp
          </span>
          <div className="flex items-center gap-1">
            {mandatorySkills.map((sk) => (
              <span key={sk} className="text-[10px] font-mono text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                {sk}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Side-by-Side Candidate Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {candidates.map((c) => {
          const isShortlisted = shortlistStatus[c.candidate_id];
          const isSelected = selectedCandidateId === c.candidate_id;
          const expYears = c.total_experience_years || 0;
          const expPercent = Math.min((expYears / (minExp * 2)) * 100, 100);
          const expSurplus = (expYears - minExp).toFixed(1);
          const hasMetExp = expYears >= minExp;
          
          const matchedSkillsList = (c.matched_must_have || []).map((s: string) => s.toLowerCase());

          return (
            <div
              key={c.candidate_id}
              onClick={() => onSelectCandidate(c)}
              className={`bg-white rounded-3xl border transition-all duration-200 p-5 flex flex-col justify-between cursor-pointer relative ${
                isSelected
                  ? "border-emerald-600 ring-2 ring-emerald-500/20 shadow-md scale-[1.01]"
                  : "border-slate-200 hover:border-slate-300 hover:shadow-sm"
              }`}
            >
              {/* Top Card Row: Rank, Initials, Name & Shortlist Toggle */}
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-black text-sm flex items-center justify-center shrink-0 shadow-2xs">
                      {String(c.applicant_metadata?.full_name || "CC")
                        .split(" ")
                        .map((n: string) => n[0])
                        .slice(0, 2)
                        .join("")}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-black text-slate-900 bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded">
                          #{c.rank}
                        </span>
                        <span className="text-xs font-bold text-slate-900 line-clamp-1">
                          {c.applicant_metadata?.full_name || "Candidate"}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-500 line-clamp-1">
                        {c.seniority_level} &bull; {c.education_details?.college || "Accredited"}
                      </span>
                    </div>
                  </div>

                  {/* Shortlist Toggle Button */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleShortlist(c.candidate_id);
                    }}
                    className={`p-1.5 rounded-lg border transition-all active:scale-90 cursor-pointer shrink-0 ${
                      isShortlisted
                        ? "bg-emerald-600 border-emerald-600 text-white shadow-xs"
                        : "bg-white border-slate-200 text-slate-400 hover:text-emerald-700 hover:border-emerald-300"
                    }`}
                    title={isShortlisted ? "Shortlisted for interview" : "Click to shortlist"}
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* 1. VISUAL GAUGE: Composite Match Radial Ring Dial */}
                <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-2xl flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Composite Fit
                    </span>
                    <div className="text-2xl font-black text-slate-900 tabular-nums">
                      {c.overall_score}%
                    </div>
                    <span className="text-[10px] text-slate-500 block">
                      Semantic NLP: <strong className="text-slate-700">{c.semantic_score}%</strong>
                    </span>
                  </div>

                  {/* Mini Radial SVG Ring */}
                  <div className="relative w-14 h-14 shrink-0 flex items-center justify-center">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 44 44">
                      <circle cx="22" cy="22" r="18" fill="none" stroke="#e2e8f0" strokeWidth="4" />
                      <circle
                        cx="22"
                        cy="22"
                        r="18"
                        fill="none"
                        stroke={c.overall_score >= 80 ? "#059669" : c.overall_score >= 60 ? "#d97706" : "#dc2626"}
                        strokeWidth="4"
                        strokeDasharray={2 * Math.PI * 18}
                        strokeDashoffset={(2 * Math.PI * 18) - ((c.overall_score / 100) * (2 * Math.PI * 18))}
                        strokeLinecap="round"
                      />
                    </svg>
                    <span className="absolute text-[11px] font-extrabold text-slate-800">
                      {Math.round(c.overall_score)}%
                    </span>
                  </div>
                </div>

                {/* 2. VISUAL GAUGE: Net Experience Bar vs Min Role Target */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[11px] font-bold text-slate-700">Net Experience</span>
                    <span className={`text-[11px] font-extrabold tabular-nums ${hasMetExp ? "text-emerald-700" : "text-amber-700"}`}>
                      {expYears} yrs {hasMetExp ? `(+${expSurplus}y surplus)` : `(${expSurplus}y gap)`}
                    </span>
                  </div>

                  {/* Progress Bar with Min Exp Threshold Marker */}
                  <div className="relative w-full h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${hasMetExp ? "bg-emerald-600" : "bg-amber-500"}`}
                      style={{ width: `${expPercent}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[9px] text-slate-400 font-mono">
                    <span>0y</span>
                    <span className="font-bold text-slate-600">Threshold: {minExp}y min</span>
                    <span>{minExp * 2}y+</span>
                  </div>
                </div>

                {/* 3. VISUAL GAUGE: Mandatory Opening Skills Coverage Grid */}
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[11px] font-bold text-slate-700">Mandatory Skill Coverage</span>
                    <span className="text-[10px] font-bold text-slate-500 tabular-nums">
                      {c.matched_must_have?.length || 0} of {mandatorySkills.length}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    {mandatorySkills.map((sk) => {
                      const isMatched = matchedSkillsList.includes(sk);
                      return (
                        <div
                          key={sk}
                          className={`flex items-center gap-1.5 px-2 py-1 rounded-lg text-[10px] font-bold border transition-colors ${
                            isMatched
                              ? "bg-emerald-50 text-emerald-900 border-emerald-200/80"
                              : "bg-amber-50/70 text-amber-900 border-amber-200/70"
                          }`}
                        >
                          {isMatched ? (
                            <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                          ) : (
                            <XCircle className="w-3 h-3 text-amber-500 shrink-0" />
                          )}
                          <span className="truncate">{sk}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 4. VISUAL GAUGE: Scale Concurrency & Academic Rigor */}
                <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
                  <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl">
                    <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 block">
                      Scale & Concurrency
                    </span>
                    <span className="font-extrabold text-slate-900 text-xs truncate block mt-0.5">
                      {c.projects?.[0]?.metrics?.[0] ? String(c.projects[0].metrics[0]) : "Verified MVP Tier"}
                    </span>
                  </div>

                  <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl">
                    <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 block">
                      Normalized Grade
                    </span>
                    <span className="font-extrabold text-slate-900 text-xs block mt-0.5">
                      {c.education_details?.normalized_cgpa_10 || 8.0} / 10 CGPA
                    </span>
                  </div>
                </div>
              </div>

              {/* Bottom Card Action */}
              <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
                  <span>Candidate #{c.candidate_id}</span>
                </span>
                <span className="text-xs font-bold text-emerald-700 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                  <span>Inspect Visual Scorecard</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
