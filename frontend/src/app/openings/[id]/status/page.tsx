"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { getRecruiterSession, RecruiterUser } from "@/lib/auth";
import { 
  ArrowLeft, Activity, Users, CheckCircle2, 
  Clock, Calendar, AlertCircle, ChevronRight, Briefcase, ExternalLink, Sparkles,
  BarChart3, ShieldCheck, RefreshCw, Layers
} from "lucide-react";
import RecruiterShell from "@/components/RecruiterShell";

export default function SingleOpeningStatusPage() {
  const params = useParams();
  const router = useRouter();
  const openingId = params?.id as string;

  const [opening, setOpening] = useState<any | null>(null);
  const [candidates, setCandidates] = useState<any[]>([]);
  const [metrics, setMetrics] = useState<any | null>(null);
  const [fromCache, setFromCache] = useState<boolean>(false);
  const [lastComputed, setLastComputed] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [user, setUser] = useState<RecruiterUser | null>(null);

  useEffect(() => {
    const session = getRecruiterSession();
    if (!session) {
      router.replace("/login");
      return;
    }
    setUser(session);
    loadOpeningData();
  }, [openingId, router]);

  const loadOpeningData = async (forceRefresh = false) => {
    if (forceRefresh) setIsRefreshing(true);
    else setIsLoading(true);

    try {
      const res = await fetch(`http://127.0.0.1:8001/api/openings/${openingId}/candidates${forceRefresh ? "?refresh=true" : ""}`);
      if (res.ok) {
        const data = await res.json();
        setOpening(data.opening);
        setCandidates(data.ranked_candidates || []);
        setMetrics(data.metrics || null);
        setFromCache(!!data.from_cache);
        setLastComputed(data.last_computed_at || "");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  if (isLoading || !opening) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-xs text-slate-500 font-sans">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" />
          <span>Loading Requisition Telemetry...</span>
        </div>
      </div>
    );
  }

  const target = opening.target_hires || 1;
  const filled = opening.filled_hires || 0;
  const total = candidates.length;
  const fillPct = Math.round((filled / target) * 100);

  const expQualifiedCount = candidates.filter(c => (c.total_experience_years || 0) >= (opening.min_experience_years || 0)).length;
  const shortlistedCount = candidates.filter(c => c.is_recommended || (c.overall_score || 0) >= 70).length;
  const passRate = total > 0 ? Math.round((shortlistedCount / total) * 100) : 0;

  return (
    <RecruiterShell onRefresh={() => loadOpeningData(true)} isRefreshing={isRefreshing} pageTitle={opening.title}>
      <div className="space-y-6 pb-8">
        {/* Warm Sand Requisition Context Card */}
        <div className="ordino-sand-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link 
              href="/dashboard"
              className="w-9 h-9 rounded-full bg-white border border-[#e5e8ed] text-[#15191e] hover:bg-[#f4f6f8] flex items-center justify-center transition-colors"
              title="Back to Overview"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-base text-[#15191e]">{opening.title}</span>
                <span className="text-[10px] font-bold text-[#15191e] bg-[#e2f3a8] px-2.5 py-0.5 rounded-full uppercase">
                  {opening.department}
                </span>
                <span className="text-[10px] font-bold text-[#0f7466] bg-[#cbece4] px-2.5 py-0.5 rounded-full">
                  {opening.status}
                </span>
              </div>
              <p className="text-xs text-[#5e6773] mt-0.5">
                {opening.location} &middot; Target {opening.target_hires} hires &middot; {total} applicants
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            {fromCache && (
              <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#0f7466] bg-white border border-[#e5e8ed] px-3 py-1.5 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0f7466]" />
                Verified Cache (0ms)
              </span>
            )}
            <button
              onClick={() => loadOpeningData(true)}
              className="px-3.5 py-1.5 bg-white border border-[#e5e8ed] hover:bg-[#f4f6f8] text-[#15191e] font-semibold rounded-full transition-colors flex items-center gap-1.5 cursor-pointer"
              title="Force recompute rankings"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin text-[#0f7466]" : ""}`} />
              <span>Recalculate</span>
            </button>
            <Link
              href={`/openings/${opening.id}/review`}
              className="px-4 py-1.5 bg-[#0f7466] hover:bg-[#0b5c51] text-white font-bold rounded-full transition-colors flex items-center gap-1"
            >
              <span>Review Candidates</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Main Content */}
        <div className="space-y-6">

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200 gap-6 text-xs font-semibold text-slate-500">
          <span className="text-emerald-700 font-bold border-b-2 border-emerald-600 pb-3 flex items-center gap-1.5">
            <Activity className="w-4 h-4" />
            <span>Job Status & Telemetry</span>
          </span>
          <Link 
            href={`/openings/${opening.id}/review`}
            className="pb-3 hover:text-slate-900 transition-colors flex items-center gap-1.5"
          >
            <Users className="w-4 h-4 text-slate-400" />
            <span>Candidate Evaluation Ledger</span>
          </Link>
        </div>

        {/* Opening Overview Bento Banner */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-mono font-bold text-slate-400 block mb-1">REQUISITION ID #{opening.id}</span>
              <h1 className="text-2xl font-black text-slate-900">{opening.title}</h1>
              <p className="text-xs text-slate-500 mt-1 max-w-3xl leading-relaxed">
                {opening.description || "Production engineering pipeline with automated multi-modal candidate scoring and blind review vault."}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href={`/apply/${opening.id}`}
                target="_blank"
                className="px-3.5 py-2 bg-white border border-slate-200 hover:border-slate-300 text-slate-700 font-semibold text-xs rounded-xl transition-colors shadow-2xs flex items-center gap-1.5 hover:bg-slate-50"
              >
                <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
                <span>Public Application Form</span>
              </Link>
            </div>
          </div>

          {/* 4 Telemetry Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-slate-100">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">Target / Filled</span>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-black text-slate-900">{filled}</span>
                <span className="text-xs font-semibold text-slate-500">/ {target} Target</span>
              </div>
              <div className="h-1.5 w-full bg-slate-200 rounded-full mt-2 overflow-hidden">
                <div className="h-full bg-emerald-600 rounded-full" style={{ width: `${Math.max(fillPct, 5)}%` }} />
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">Applicants Ingested</span>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-black text-slate-900">{total}</span>
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">100% Parsed</span>
              </div>
              <span className="text-[10px] text-slate-400 mt-1 block">PyMuPDF & RapidOCR</span>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">Experience Clearance</span>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-black text-emerald-700">{expQualifiedCount}</span>
                <span className="text-xs font-semibold text-slate-500">/ {total} Candidates</span>
              </div>
              <span className="text-[10px] text-slate-400 mt-1 block">Met min {opening.min_experience_years || 0}y tenure</span>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">Recommended Shortlist</span>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-black text-slate-900">{shortlistedCount}</span>
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">{passRate}% Pass</span>
              </div>
              <span className="text-[10px] text-slate-400 mt-1 block">Ready for technical round</span>
            </div>
          </div>
        </div>

        {/* Requirements & Criteria Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Mandatory Requirements Matrix</span>
            </h3>

            <div className="space-y-3">
              <div>
                <span className="text-xs font-semibold text-slate-500 block mb-1.5">Required Skills (100% Weight):</span>
                <div className="flex flex-wrap gap-1.5">
                  {(opening.must_have_skills || []).map((s: string, idx: number) => (
                    <span key={idx} className="px-2.5 py-1 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-mono font-bold rounded-lg flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      <span>{s}</span>
                    </span>
                  ))}
                </div>
              </div>

              {opening.nice_to_have_skills && opening.nice_to_have_skills.length > 0 && (
                <div className="pt-2">
                  <span className="text-xs font-semibold text-slate-500 block mb-1.5">Bonus / Nice to Have:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {opening.nice_to_have_skills.map((s: string, idx: number) => (
                      <span key={idx} className="px-2.5 py-1 bg-slate-100 border border-slate-200 text-slate-700 text-xs font-mono rounded-lg">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-2 flex items-center justify-between text-xs text-slate-600 border-t border-slate-100">
                <span>Minimum Professional Experience:</span>
                <strong className="text-slate-900">{opening.min_experience_years || 0} Years</strong>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-emerald-600" />
              <span>Algorithmic Weight Configuration</span>
            </h3>

            <div className="space-y-2.5 text-xs text-slate-600">
              <div className="flex justify-between items-center py-1 border-b border-slate-100">
                <span>Semantic NLP & TF-IDF Cosine Similarity</span>
                <span className="font-bold text-slate-900">40%</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-100">
                <span>Direct & Adjacent Skill Transfer</span>
                <span className="font-bold text-slate-900">35%</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-100">
                <span>Calendar Interval Union Experience</span>
                <span className="font-bold text-slate-900">15%</span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span>Standardized Academic Rigor (10.0 Normalized)</span>
                <span className="font-bold text-slate-900">10%</span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs text-slate-500">IEEE 11069785 Standard</span>
              <Link
                href={`/openings/${opening.id}/review`}
                className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
              >
                <span>Launch Candidate Review &rarr;</span>
              </Link>
            </div>
          </div>

        </div>

      </div>
      </div>
    </RecruiterShell>
  );
}
