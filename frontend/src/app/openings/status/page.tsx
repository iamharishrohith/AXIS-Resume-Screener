"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getRecruiterSession, RecruiterUser } from "@/lib/auth";
import { 
  ArrowLeft, Activity, Users, CheckCircle2, 
  Clock, Calendar, AlertCircle, ChevronRight, Briefcase, ExternalLink, Sparkles
} from "lucide-react";
import RecruiterShell from "@/components/RecruiterShell";

export default function AllOpeningsStatusPage() {
  const router = useRouter();
  const [openings, setOpenings] = useState<any[]>([]);
  const [user, setUser] = useState<RecruiterUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const session = getRecruiterSession();
    if (!session) {
      router.replace("/login");
      return;
    }
    setUser(session);
    fetchData();
  }, [router]);

  const fetchData = async () => {
    try {
      const res = await fetch("http://127.0.0.1:8001/api/openings");
      if (res.ok) {
        const data = await res.json();
        setOpenings(data.openings || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const totalPositions = openings.reduce((acc, curr) => acc + (curr.target_hires || 1), 0);
  const totalFilled = openings.reduce((acc, curr) => acc + (curr.filled_hires || 0), 0);
  const totalApplicants = openings.reduce((acc, curr) => acc + (curr.applicant_count || 0), 0);

  return (
    <RecruiterShell onRefresh={fetchData} pageTitle="Opening Status">
      <div className="space-y-6 pb-8">
        
        {/* Title & Telemetry */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--ink-primary)] flex items-center gap-2.5">
              <span>Current Requisition Status &amp; Health</span>
              <span className="text-xs font-bold text-[#0f7466] bg-[#cbece4] px-3 py-0.5 rounded-full">
                {openings.length} Configured Roles
              </span>
            </h1>
            <p className="text-xs text-[var(--ink-secondary)] mt-1">
              Active pipeline monitoring, target-vs-filled ratios, and velocity tracking across all engineering domains.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold">
            <span className="px-3.5 py-1.5 bg-[#f7f3e4] rounded-full text-[#15191e]">
              Target Hires: <strong>{totalPositions}</strong>
            </span>
            <span className="px-3.5 py-1.5 bg-[#cbece4] rounded-full text-[#0f7466]">
              Total Applicants: <strong>{totalApplicants}</strong>
            </span>
          </div>
        </div>

        {/* Requisitions Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {openings.map((opening) => {
            const target = opening.target_hires || 1;
            const filled = opening.filled_hires || 0;
            const apps = opening.applicant_count || 0;
            const fillPct = Math.round((filled / target) * 100);

            const getDeptBadge = (dept: string) => {
              switch (dept) {
                case "Engineering": return "bg-blue-50 text-blue-700 border-blue-200";
                case "AI / ML": return "bg-purple-50 text-purple-700 border-purple-200";
                case "Hardware / Embedded": return "bg-amber-50 text-amber-800 border-amber-200";
                case "BPO / Operations": return "bg-teal-50 text-teal-800 border-teal-200";
                default: return "bg-slate-100 text-slate-700 border-slate-200";
              }
            };

            return (
              <div 
                key={opening.id}
                className="ordino-card p-6 space-y-5 ordino-card-hover"
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase tracking-wider ${getDeptBadge(opening.department)}`}>
                        {opening.department}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                        opening.status === "Active" 
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200" 
                          : "bg-slate-100 text-slate-600 border-slate-200"
                      }`}>
                        {opening.status}
                      </span>
                    </div>
                    <h2 className="text-base font-bold text-slate-900">{opening.title}</h2>
                    <span className="text-xs text-slate-500 flex items-center gap-2 mt-1">
                      <span>{opening.location}</span>
                      <span>&bull;</span>
                      <span className="text-indigo-800 font-medium">Min {opening.min_experience_years || 0}+ Yrs Experience</span>
                    </span>
                  </div>

                  <span className="text-xs font-mono font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200">
                    #{opening.id}
                  </span>
                </div>

                {/* Progress Bar: Target vs Filled */}
                <div className="space-y-1.5 p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-semibold text-slate-600">Headcount Progress</span>
                    <span className="font-bold text-slate-900">{filled} / {target} Filled ({fillPct}%)</span>
                  </div>
                  <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full transition-all duration-500"
                      style={{ width: `${Math.max(fillPct, 5)}%` }}
                    />
                  </div>
                </div>

                {/* Key Telemetry Stats */}
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-3 rounded-xl bg-sky-50/70 border border-sky-200">
                    <span className="text-[10px] font-bold text-sky-800 block uppercase">In Pipeline</span>
                    <span className="text-lg font-black text-sky-950 block mt-0.5">{apps}</span>
                    <span className="text-[10px] text-sky-600 font-medium">Resumes</span>
                  </div>

                  <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200">
                    <span className="text-[10px] font-bold text-amber-800 block uppercase">Deadline</span>
                    <span className="text-xs font-bold text-amber-900 block mt-1.5">{opening.end_date || "2026-12-31"}</span>
                    <span className="text-[10px] text-amber-700 font-semibold">Active</span>
                  </div>

                  <div className="p-3 rounded-xl bg-indigo-50/70 border border-indigo-200">
                    <span className="text-[10px] font-bold text-indigo-800 block uppercase">Screener</span>
                    <span className="text-xs font-bold text-indigo-900 block mt-1.5">IEEE 11069785</span>
                    <span className="text-[10px] text-indigo-600 font-medium">NLP Vectorized</span>
                  </div>
                </div>

                {/* Mandatory Skills Preview */}
                <div className="space-y-1.5">
                  <span className="text-[11px] font-semibold text-slate-500 block">Mandatory Evaluation Criteria:</span>
                  <div className="flex flex-wrap gap-1">
                    {(opening.must_have_skills || []).map((skill: string, i: number) => (
                      <span key={i} className="text-[11px] font-mono bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded-md font-medium">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-3">
                  <Link
                    href={`/openings/${opening.id}/status`}
                    className="flex-1 py-2 text-center text-xs font-bold text-[#15191e] bg-[var(--surface-card)] border border-[var(--line)] hover:bg-[var(--surface-muted)] rounded-full transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Activity className="w-3.5 h-3.5 text-[#0d3f8a]" />
                    <span>Job Deep Analytics</span>
                  </Link>

                  <Link
                    href={`/openings/${opening.id}/review`}
                    className="flex-1 py-2 text-center text-xs font-bold text-white bg-[#0f7466] hover:bg-[#0b5c51] rounded-full transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Users className="w-3.5 h-3.5" />
                    <span>Review Candidates</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

              </div>
            );
          })}
        </div>

      </div>
    </RecruiterShell>
  );
}
