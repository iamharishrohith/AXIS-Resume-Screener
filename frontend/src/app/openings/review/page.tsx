"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getRecruiterSession, RecruiterUser } from "@/lib/auth";
import {
  Users,
  ChevronRight,
  Search,
  ExternalLink,
  Activity,
  CheckCircle2,
  RefreshCw,
  ArrowUpRight,
  Sparkles,
  FileText,
  Gauge,
} from "lucide-react";
import RecruiterShell from "@/components/RecruiterShell";

export default function AllOpeningsReviewHub() {
  const router = useRouter();
  const [openings, setOpenings] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [candidates, setCandidates] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [user, setUser] = useState<RecruiterUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCandidatesLoading, setIsCandidatesLoading] = useState(false);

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
        const list = data.openings || [];
        setOpenings(list);
        if (list.length > 0 && !selectedId) {
          setSelectedId(list[0].id);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!selectedId) return;
    setIsCandidatesLoading(true);
    fetch(`http://127.0.0.1:8001/api/openings/${selectedId}/candidates`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        setCandidates(d?.ranked_candidates || []);
      })
      .catch(() => setCandidates([]))
      .finally(() => setIsCandidatesLoading(false));
  }, [selectedId]);

  const filteredOpenings = openings.filter((o) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      o.title?.toLowerCase().includes(q) ||
      o.department?.toLowerCase().includes(q) ||
      o.location?.toLowerCase().includes(q)
    );
  });

  const selectedOpening = openings.find((o) => o.id === selectedId) || openings[0];
  const shortlistedCount = candidates.filter(
    (c) => c.is_recommended || (c.overall_score || 0) >= 70
  ).length;
  const passRate =
    candidates.length > 0 ? Math.round((shortlistedCount / candidates.length) * 100) : 0;

  return (
    <RecruiterShell onRefresh={fetchData} pageTitle="Candidate Journeys">
      <div className="flex flex-col lg:flex-row gap-5 min-h-[calc(100vh-11rem)]">
        {/* Left Master Panel: Searchable Requisitions List (Ordino Clients-style column) */}
        <div className="w-full lg:w-[290px] shrink-0 ordino-card p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-[var(--ink-primary)]">Requisitions</h2>
              <span className="px-2 py-0.5 rounded-full bg-[var(--surface-muted)] text-[11px] font-bold text-[var(--ink-secondary)]">
                {openings.length}
              </span>
            </div>
            <Link
              href="/openings?new=1"
              className="w-7 h-7 rounded-full border border-[var(--line)] hover:bg-[var(--surface-muted)] flex items-center justify-center text-[var(--ink-primary)] text-sm font-bold"
              title="New Requisition"
            >
              +
            </Link>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Find a requisition..."
              className="w-full bg-[var(--surface-muted)] border border-[var(--line)] rounded-full pl-8 pr-3 py-1.5 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[#0f7466]/30"
            />
          </div>

          <div className="space-y-2.5 overflow-y-auto max-h-[600px] pr-0.5">
            {isLoading ? (
              <p className="text-xs text-[var(--ink-muted)] p-3">Loading requisitions...</p>
            ) : filteredOpenings.length === 0 ? (
              <p className="text-xs text-[var(--ink-muted)] p-3">No requisitions found.</p>
            ) : (
              filteredOpenings.map((op) => {
                const isSelected = op.id === selectedOpening?.id;
                return (
                  <div
                    key={op.id}
                    onClick={() => setSelectedId(op.id)}
                    className={`p-3.5 rounded-[16px] border cursor-pointer transition-all space-y-2.5 ${
                      isSelected
                        ? "bg-[#f7f3e4] border-[#0f7466]/30 shadow-2xs"
                        : "bg-[var(--surface-muted)]/60 border-[var(--line)] hover:bg-[var(--surface-muted)]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#15191e] truncate">{op.title}</p>
                        <p className="text-[11px] text-[#5e6773] truncate">{op.department}</p>
                      </div>
                      <span
                        className={`w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 ${
                          isSelected
                            ? "bg-[#0f7466] text-white"
                            : "bg-white text-[#15191e] border border-[#e5e8ed]"
                        }`}
                      >
                        {op.applicant_count || 0}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Link
                        href={`/openings/${op.id}/status`}
                        onClick={(e) => e.stopPropagation()}
                        className="flex-1 py-1 px-2.5 rounded-full bg-white border border-[#e5e8ed] hover:border-[#0f7466]/40 text-[11px] font-semibold text-[#15191e] flex items-center justify-center gap-1"
                      >
                        <Activity className="w-3 h-3 text-[#0d3f8a]" />
                        <span>Status</span>
                      </Link>
                      <Link
                        href={`/openings/${op.id}/review`}
                        onClick={(e) => e.stopPropagation()}
                        className="flex-1 py-1 px-2.5 rounded-full bg-white border border-[#e5e8ed] hover:border-[#0f7466] text-[11px] font-bold text-[#0f7466] flex items-center justify-center gap-1"
                      >
                        <span>Ledger</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Detail Workspace */}
        <div className="flex-1 min-w-0 space-y-5">
          {selectedOpening ? (
            <>
              {/* Warm Sand Header Card (Ordino Signature) */}
              <div className="ordino-sand-card p-5 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={fetchData}
                      className="px-3 py-1 rounded-full bg-white border border-[#e5e8ed] text-[11px] font-semibold text-[#15191e] hover:bg-slate-50 flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>Refresh</span>
                    </button>
                    <Link
                      href={`/apply/${selectedOpening.id}`}
                      target="_blank"
                      className="px-3 py-1 rounded-full bg-white border border-[#e5e8ed] text-[11px] font-semibold text-[#15191e] hover:bg-slate-50 flex items-center gap-1"
                    >
                      <ExternalLink className="w-3 h-3 text-[#0f7466]" />
                      <span>Public Portal</span>
                    </Link>
                  </div>

                  <Link
                    href={`/openings/${selectedOpening.id}/review`}
                    className="px-4 py-1.5 rounded-full bg-[#0f7466] hover:bg-[#0b5c51] text-white text-xs font-bold flex items-center gap-1.5 shadow-xs"
                  >
                    <span>Open Full Evaluation Ledger</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h1 className="text-xl sm:text-2xl font-bold text-[#15191e]">
                        {selectedOpening.title}
                      </h1>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#e2f3a8] text-[#15191e] text-[11px] font-bold">
                        {selectedOpening.department}
                      </span>
                    </div>
                    <p className="text-xs text-[#5e6773]">
                      {selectedOpening.location} &middot; Min{" "}
                      {selectedOpening.min_experience_years || 0}+ yrs &middot; Target{" "}
                      {selectedOpening.target_hires} hires
                    </p>
                  </div>

                  {/* Circular Pass-Rate Ring */}
                  <div className="flex items-center gap-3 bg-white/70 rounded-2xl px-4 py-2.5 border border-[#e5e8ed]">
                    <svg className="w-10 h-10 -rotate-90" viewBox="0 0 36 36">
                      <circle
                        cx="18"
                        cy="18"
                        r="14"
                        fill="none"
                        stroke="#e5e8ed"
                        strokeWidth="3.5"
                      />
                      <circle
                        cx="18"
                        cy="18"
                        r="14"
                        fill="none"
                        stroke="#0f7466"
                        strokeWidth="3.5"
                        strokeDasharray={`${passRate * 0.88} 100`}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#5e6773] block">
                        Shortlist Rate
                      </span>
                      <span className="text-sm font-bold text-[#15191e]">{passRate}%</span>
                    </div>
                  </div>
                </div>

                {/* Inline Breadcrumb Stepper */}
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="px-3.5 py-1.5 rounded-full bg-[#0f7466] text-white font-bold">
                    Req #{selectedOpening.id}
                  </span>
                  <span className="text-[#8b939e]">&gt;</span>
                  <span className="px-3 py-1.5 rounded-full bg-[#cbece4] text-[#0f7466] font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Ingested ({candidates.length})
                  </span>
                  <span className="text-[#8b939e]">&gt;</span>
                  <span className="px-3 py-1.5 rounded-full bg-white border border-[#e5e8ed] text-[#15191e] font-semibold">
                    Shortlisted ({shortlistedCount})
                  </span>
                  <span className="text-[#8b939e]">&gt;</span>
                  <span className="px-3 py-1.5 rounded-full bg-white border border-[#e5e8ed] text-[#5e6773] font-semibold">
                    Target ({selectedOpening.target_hires})
                  </span>
                </div>
              </div>

              {/* Candidate Journeys Table / Cards */}
              <div className="ordino-card p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-bold text-[var(--ink-primary)]">
                      Candidate Evaluation Queue
                    </h2>
                    <p className="text-xs text-[var(--ink-secondary)]">
                      Click Open Full Evaluation Ledger for ATS Breakdown, Radar Charts, and Role Deep Analysis
                    </p>
                  </div>
                </div>

                {isCandidatesLoading ? (
                  <div className="py-10 text-center text-xs text-[var(--ink-muted)]">
                    Loading candidates...
                  </div>
                ) : candidates.length === 0 ? (
                  <div className="py-10 text-center space-y-3 bg-[var(--surface-muted)]/50 rounded-2xl border border-dashed border-[var(--line)]">
                    <Users className="w-8 h-8 text-[#0f7466] mx-auto" />
                    <p className="text-sm font-bold text-[var(--ink-primary)]">
                      No candidate resumes submitted yet
                    </p>
                    <p className="text-xs text-[var(--ink-secondary)]">
                      Submit a real PDF or DOCX resume via the public portal to begin evaluation.
                    </p>
                    <Link
                      href={`/apply/${selectedOpening.id}`}
                      target="_blank"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0f7466] text-white text-xs font-bold"
                    >
                      <span>Open Application Portal</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                ) : (
                  <div className="divide-y divide-[var(--line-subtle)]">
                    {candidates.map((c, idx) => {
                      const meta = c.applicant_metadata || {};
                      const ats = c.ats_analysis?.ats_score || 0;
                      return (
                        <div
                          key={c.candidate_id || idx}
                          className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3">
                            <span className="w-8 h-8 rounded-full bg-[#f7f3e4] text-[#0f7466] font-bold text-xs flex items-center justify-center shrink-0">
                              #{c.rank || idx + 1}
                            </span>
                            <div>
                              <p className="text-sm font-bold text-[var(--ink-primary)]">
                                {meta.full_name || `Candidate #${c.candidate_id?.slice(0, 6)}`}
                              </p>
                              <p className="text-xs text-[var(--ink-secondary)]">
                                {c.total_experience_years || 0} yrs exp &middot;{" "}
                                {c.seniority_level || "Engineer"}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <span className="px-3 py-1 rounded-full bg-[#cbece4] text-[#0f7466] text-xs font-bold flex items-center gap-1">
                              <Sparkles className="w-3 h-3" />
                              Fit {c.overall_score || 0}%
                            </span>
                            <span className="px-3 py-1 rounded-full bg-[#d1e6f8] text-[#0d3f8a] text-xs font-bold flex items-center gap-1">
                              <Gauge className="w-3 h-3" />
                              ATS {ats}%
                            </span>
                            <Link
                              href={`/openings/${selectedOpening.id}/review`}
                              className="px-3.5 py-1.5 rounded-full bg-[#0f7466] text-white text-xs font-bold"
                            >
                              Inspect
                            </Link>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="ordino-card p-12 text-center space-y-3">
              <FileText className="w-10 h-10 text-[#0f7466] mx-auto" />
              <p className="text-base font-bold text-[var(--ink-primary)]">
                No requisitions configured
              </p>
              <Link
                href="/openings?new=1"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0f7466] text-white text-xs font-bold"
              >
                Create First Requisition
              </Link>
            </div>
          )}
        </div>
      </div>
    </RecruiterShell>
  );
}
