"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getRecruiterSession, RecruiterUser } from "@/lib/auth";
import {
  Plus,
  ExternalLink,
  Users,
  ChevronRight,
  Briefcase,
  Activity,
  CheckCircle2,
  ShieldCheck,
  Layers,
  Trash2,
  FileCheck2,
  Sparkles,
  Target,
  ArrowUpRight,
} from "lucide-react";
import RecruiterShell from "@/components/RecruiterShell";
import PurgeAllModal from "@/components/PurgeAllModal";

export default function RecruiterDashboard() {
  const router = useRouter();
  const [openings, setOpenings] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any | null>(null);
  const [user, setUser] = useState<RecruiterUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isPurgeModalOpen, setIsPurgeModalOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<"All" | "Active" | "Closed">("All");

  useEffect(() => {
    const session = getRecruiterSession();
    if (!session) {
      router.replace("/login");
      return;
    }
    setUser(session);
    loadAllData();
  }, [router]);

  const loadAllData = async () => {
    setIsSyncing(true);
    try {
      const [resOpenings, resAnalytics] = await Promise.all([
        fetch("http://127.0.0.1:8001/api/openings"),
        fetch("http://127.0.0.1:8001/api/analytics/master"),
      ]);
      if (resOpenings.ok) {
        const oData = await resOpenings.json();
        setOpenings(oData.openings || []);
      }
      if (resAnalytics.ok) {
        const aData = await resAnalytics.json();
        setAnalytics(aData);
      }
    } catch (err) {
      console.error("Dashboard data load error:", err);
    } finally {
      setIsLoading(false);
      setIsSyncing(false);
    }
  };

  const handleToggleClose = async (openingId: string, currentStatus: string) => {
    const endpoint = currentStatus === "Closed" ? "reopen" : "close";
    if (
      currentStatus !== "Closed" &&
      !confirm("Finalize and close this opening? Public applications will be disabled.")
    ) {
      return;
    }
    try {
      const res = await fetch(`http://127.0.0.1:8001/api/openings/${openingId}/${endpoint}`, {
        method: "POST",
      });
      if (res.ok) loadAllData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteOpening = async (openingId: string, title: string) => {
    if (
      !confirm(
        `Permanently delete requisition "${title}" and all its candidate data? This cannot be undone.`
      )
    ) {
      return;
    }
    try {
      const res = await fetch(`http://127.0.0.1:8001/api/openings/${openingId}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete opening");
      loadAllData();
    } catch (err: any) {
      alert(`Error deleting opening: ${err.message}`);
    }
  };

  const summary = analytics?.summary || {
    total_openings: openings.length,
    active_openings: openings.filter((o) => o.status === "Active").length,
    closed_openings: openings.filter((o) => o.status === "Closed").length,
    total_target_hires: openings.reduce((acc, curr) => acc + (curr.target_hires || 1), 0),
    total_filled_hires: openings.reduce((acc, curr) => acc + (curr.filled_hires || 0), 0),
    total_applicants: openings.reduce((acc, curr) => acc + (curr.applicant_count || 0), 0),
    overall_avg_score: 0,
    top_score: 0,
    shortlisted_count: 0,
    experience_qualified_count: 0,
  };

  const funnel = analytics?.pipeline_funnel || [
    { stage: "Ingested Resumes", count: summary.total_applicants, conversion: "100%" },
    { stage: "Experience Qualified", count: summary.experience_qualified_count, conversion: "0%" },
    { stage: "Interview Shortlist", count: summary.shortlisted_count, conversion: "0%" },
    { stage: "Hired / Filled", count: summary.total_filled_hires, conversion: "0%" },
  ];

  const topSkills = analytics?.top_skills_distribution || [];

  const filteredOpenings = openings.filter((o) =>
    statusFilter === "All" ? true : o.status === statusFilter
  );

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[var(--canvas-mist)] flex items-center justify-center text-xs text-[var(--ink-secondary)]">
        <div className="flex items-center gap-2.5 bg-white px-5 py-3 rounded-full border border-[#e5e8ed] shadow-xs">
          <div className="w-4 h-4 border-2 border-[#0f7466] border-t-transparent rounded-full animate-spin" />
          <span className="font-semibold">Loading AXIS 360 Workspace...</span>
        </div>
      </div>
    );
  }

  return (
    <RecruiterShell onRefresh={loadAllData} isRefreshing={isSyncing} pageTitle="Overview">
      <div className="space-y-6">
        {/* Ordino Greeting Header & Pill Action Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[var(--ink-primary)]">
              {greeting}, {user?.email?.split("@")[0] || "Recruiter"}
            </h1>
            <p className="text-xs sm:text-[13px] text-[var(--ink-secondary)] mt-1 flex flex-wrap items-center gap-1.5">
              <span>Live SQLite WAL</span>
              <span>&middot;</span>
              <strong className="text-[var(--ink-primary)] font-semibold">
                {summary.active_openings}
              </strong>{" "}
              active requisitions
              <span>&middot;</span>
              <strong className="text-[#0f7466] font-semibold">
                {summary.total_applicants}
              </strong>{" "}
              resumes ingested
              <span>&middot;</span>
              <strong className="text-[#0d3f8a] font-semibold">
                {summary.shortlisted_count}
              </strong>{" "}
              shortlisted
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPurgeModalOpen(true)}
              className="px-4 py-2 rounded-full border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Purge All Data</span>
            </button>
            <Link
              href="/careers"
              target="_blank"
              className="px-4 py-2 rounded-full border border-[var(--line)] bg-[var(--surface-card)] hover:bg-[var(--surface-muted)] text-[var(--ink-primary)] text-xs font-bold transition-colors flex items-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#0f7466]" />
              <span>Public Portal</span>
            </Link>
            <Link
              href="/openings?new=1"
              className="px-4 py-2 rounded-full bg-[#0f7466] hover:bg-[#0b5c51] text-white text-xs font-bold transition-colors flex items-center gap-1.5 shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New requisition</span>
            </Link>
          </div>
        </div>

        {/* 4 Pastel Tinted KPI Cards (Ordino Dispatch Style) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Tile 1: Mint */}
          <div className="rounded-[18px] bg-[#cbece4] p-5 flex flex-col justify-between min-h-[132px] relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#15191e]/80">Resumes ingested</span>
              <span className="w-8 h-8 rounded-full bg-white/70 flex items-center justify-center text-[#0f7466]">
                <FileCheck2 className="w-4 h-4" />
              </span>
            </div>
            <div className="flex items-end justify-between mt-4">
              <div>
                <span className="text-3xl font-bold text-[#15191e] tabular-nums block leading-none">
                  {summary.total_applicants}
                </span>
                <span className="text-[11px] font-medium text-[#15191e]/70 mt-1.5 block">
                  {summary.experience_qualified_count} experience qualified
                </span>
              </div>
              {/* Mini vertical bar sparkline */}
              <div className="flex items-end gap-1 h-10">
                {[35, 50, 42, 68, 82, 100].map((h, i) => (
                  <span
                    key={i}
                    className={`w-1.5 rounded-full ${
                      i === 5 ? "bg-[#15191e]" : "bg-[#15191e]/20"
                    }`}
                    style={{ height: `${summary.total_applicants > 0 ? h : 24}%` }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Tile 2: Sky Blue */}
          <div className="rounded-[18px] bg-[#d1e6f8] p-5 flex flex-col justify-between min-h-[132px] relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#15191e]/80">Shortlisted</span>
              <span className="w-8 h-8 rounded-full bg-white/70 flex items-center justify-center text-[#0d3f8a]">
                <Users className="w-4 h-4" />
              </span>
            </div>
            <div className="flex items-end justify-between mt-4">
              <div>
                <span className="text-3xl font-bold text-[#15191e] tabular-nums block leading-none">
                  {summary.shortlisted_count}
                </span>
                <span className="text-[11px] font-medium text-[#15191e]/70 mt-1.5 block">
                  {summary.total_filled_hires} hired to date
                </span>
              </div>
              <div className="flex items-end gap-1 h-10">
                {[45, 30, 62, 55, 78, 40].map((h, i) => (
                  <span
                    key={i}
                    className={`w-1.5 rounded-full ${
                      i === 5 ? "bg-[#15191e]" : "bg-[#15191e]/20"
                    }`}
                    style={{ height: `${summary.shortlisted_count > 0 ? h : 24}%` }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Tile 3: Sage Green */}
          <div className="rounded-[18px] bg-[#d2ebcb] p-5 flex flex-col justify-between min-h-[132px] relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#15191e]/80">Avg match score</span>
              <span className="w-8 h-8 rounded-full bg-white/70 flex items-center justify-center text-[#0f7466]">
                <Sparkles className="w-4 h-4" />
              </span>
            </div>
            <div className="flex items-end justify-between mt-4">
              <div>
                <span className="text-3xl font-bold text-[#15191e] tabular-nums block leading-none">
                  {summary.overall_avg_score}%
                </span>
                <span className="text-[11px] font-medium text-[#15191e]/70 mt-1.5 block">
                  top {summary.top_score || summary.overall_avg_score}%
                </span>
              </div>
              <svg viewBox="0 0 64 28" className="w-16 h-8 text-[#15191e]">
                <path
                  d="M2 24 C14 20, 22 14, 34 15 C46 16, 52 8, 62 5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>

          {/* Tile 4: Peach-Amber */}
          <div className="rounded-[18px] bg-[#f7dac3] p-5 flex flex-col justify-between min-h-[132px] relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#15191e]/80">Target headcount</span>
              <span className="w-8 h-8 rounded-full bg-white/70 flex items-center justify-center text-amber-800">
                <Target className="w-4 h-4" />
              </span>
            </div>
            <div className="flex items-end justify-between mt-4">
              <div>
                <span className="text-3xl font-bold text-[#15191e] tabular-nums block leading-none">
                  {summary.total_target_hires}
                </span>
                <span className="text-[11px] font-medium text-[#15191e]/70 mt-1.5 block">
                  {summary.total_openings} open roles
                </span>
              </div>
              <svg viewBox="0 0 64 28" className="w-16 h-8 text-[#15191e]">
                <path
                  d="M2 14 C12 8, 22 18, 34 12 C46 6, 54 20, 62 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* 2-Column Middle Section: Intake Flow Chart + Screening Pipeline Bars */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Smooth Dual-Area Flow Chart */}
          <div className="lg:col-span-7 ordino-card p-5 sm:p-6 flex flex-col justify-between space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-[var(--ink-primary)]">
                  Evaluation flow &amp; security posture
                </h2>
                <p className="text-xs text-[var(--ink-secondary)]">
                  {summary.total_applicants} ingested &middot;{" "}
                  {analytics?.ai_security_summary?.injection_clean_rate || "0.0%"} shield clean
                </p>
              </div>

              <div className="inline-flex items-center bg-[var(--surface-muted)] rounded-full p-1 border border-[var(--line)] text-[11px] font-bold">
                {(["All", "Active", "Closed"] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setStatusFilter(tab)}
                    className={`px-3 py-1 rounded-full transition-colors cursor-pointer ${
                      statusFilter === tab
                        ? "bg-[#0f7466] text-white shadow-2xs"
                        : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs font-semibold">
              <span className="flex items-center gap-1.5 text-[var(--ink-primary)]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#0f7466]" />
                Ingested volume
              </span>
              <span className="flex items-center gap-1.5 text-[var(--ink-primary)]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#0d3f8a]" />
                Shortlisted fit
              </span>
            </div>

            {/* Smooth SVG Dual-Area Chart */}
            <div className="w-full h-44 relative">
              <svg viewBox="0 0 600 160" className="w-full h-full overflow-visible">
                <defs>
                  <linearGradient id="tealFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0f7466" stopOpacity="0.18" />
                    <stop offset="100%" stopColor="#0f7466" stopOpacity="0.01" />
                  </linearGradient>
                  <linearGradient id="navyFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0d3f8a" stopOpacity="0.14" />
                    <stop offset="100%" stopColor="#0d3f8a" stopOpacity="0.01" />
                  </linearGradient>
                </defs>
                {[30, 70, 110, 145].map((y, idx) => (
                  <line
                    key={idx}
                    x1="0"
                    y1={y}
                    x2="600"
                    y2={y}
                    stroke="#e5e8ed"
                    strokeDasharray="4 4"
                    strokeWidth="1"
                  />
                ))}
                {summary.total_applicants > 0 ? (
                  <>
                    <path
                      d="M0 110 C80 128, 130 58, 210 74 C290 90, 340 120, 410 64 C480 18, 540 42, 600 32 L600 145 L0 145 Z"
                      fill="url(#tealFill)"
                    />
                    <path
                      d="M0 110 C80 128, 130 58, 210 74 C290 90, 340 120, 410 64 C480 18, 540 42, 600 32"
                      fill="none"
                      stroke="#0f7466"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                    <path
                      d="M0 122 C90 135, 140 82, 220 90 C300 98, 350 128, 420 84 C490 48, 545 68, 600 56 L600 145 L0 145 Z"
                      fill="url(#navyFill)"
                    />
                    <path
                      d="M0 122 C90 135, 140 82, 220 90 C300 98, 350 128, 420 84 C490 48, 545 68, 600 56"
                      fill="none"
                      stroke="#0d3f8a"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                  </>
                ) : (
                  <path
                    d="M0 140 L600 140"
                    fill="none"
                    stroke="#0f7466"
                    strokeWidth="2"
                    strokeDasharray="6 6"
                  />
                )}
              </svg>
              {summary.total_applicants === 0 && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="px-3.5 py-1.5 rounded-full bg-[#f7f3e4] border border-[#e5e8ed] text-xs font-semibold text-[#5e6773]">
                    Awaiting real resume submissions to plot live flow
                  </span>
                </div>
              )}
            </div>

            {/* Bottom AI Security Strip */}
            <div className="grid grid-cols-3 gap-3 pt-3 border-t border-[var(--line-subtle)] text-xs">
              <div>
                <span className="text-[11px] text-[var(--ink-muted)] block">Injection Defense</span>
                <span className="font-bold text-[#0f7466]">
                  {analytics?.ai_security_summary?.injection_clean_rate || "0.0%"}
                </span>
              </div>
              <div>
                <span className="text-[11px] text-[var(--ink-muted)] block">Production-Grade</span>
                <span className="font-bold text-[#0d3f8a]">
                  {analytics?.ai_security_summary?.production_grade_ratio || "0.0%"}
                </span>
              </div>
              <div>
                <span className="text-[11px] text-[var(--ink-muted)] block">Sync Latency</span>
                <span className="font-bold text-[var(--ink-primary)]">
                  {analytics?.sync_telemetry?.sync_latency_ms || 0}ms WAL
                </span>
              </div>
            </div>
          </div>

          {/* Right: Ordino Horizontal Pill Pipeline Bars */}
          <div className="lg:col-span-5 ordino-card p-5 sm:p-6 flex flex-col justify-between space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-[var(--ink-primary)]">Pipeline</h2>
                <p className="text-xs text-[var(--ink-secondary)]">
                  Where every candidate stands right now
                </p>
              </div>
              <Link
                href="/openings/review"
                className="px-3.5 py-1.5 rounded-full border border-[var(--line)] hover:bg-[var(--surface-muted)] text-xs font-bold text-[var(--ink-primary)] transition-colors"
              >
                Board
              </Link>
            </div>

            <div className="space-y-4">
              {funnel.map((step: any, idx: number) => {
                const barColors = [
                  "bg-[#a7d7cd]",
                  "bg-[#69b5a8]",
                  "bg-[#0f7466]",
                  "bg-[#0d3f8a]",
                ];
                const pct =
                  summary.total_applicants > 0
                    ? Math.max(Math.round((step.count / summary.total_applicants) * 100), 10)
                    : 0;
                return (
                  <div key={idx} className="grid grid-cols-12 items-center gap-3">
                    <span className="col-span-5 text-xs font-semibold text-[var(--ink-primary)] truncate">
                      {step.stage}
                    </span>
                    <div className="col-span-6 h-5 bg-[var(--surface-muted)] rounded-full overflow-hidden p-0.5">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          barColors[idx % barColors.length]
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="col-span-1 text-right text-xs font-bold text-[var(--ink-primary)] tabular-nums">
                      {step.count}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Skill Taxonomy Pills Preview */}
            <div className="pt-3 border-t border-[var(--line-subtle)] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[var(--ink-primary)] flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-[#0f7466]" />
                  <span>Top Extracted Skills</span>
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#f7f3e4] text-[#5e6773]">
                  IEEE Taxonomy
                </span>
              </div>
              {topSkills.length === 0 ? (
                <p className="text-[11px] text-[var(--ink-muted)] italic">
                  Skills populate automatically when resumes are parsed.
                </p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {topSkills.slice(0, 8).map((sk: any, idx: number) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-full bg-[#cbece4]/60 text-[#0f7466] text-[11px] font-bold capitalize"
                    >
                      {sk.skill} ({sk.count})
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Configured Requisitions Directory (Ordino Clean Table Cards) */}
        <section className="ordino-card overflow-hidden">
          <div className="px-5 sm:px-6 py-4 border-b border-[var(--line-subtle)] flex flex-wrap items-center justify-between gap-3 bg-[#f7f3e4]/60">
            <div>
              <h2 className="text-base font-bold text-[var(--ink-primary)]">
                Configured Requisitions ({filteredOpenings.length})
              </h2>
              <p className="text-xs text-[var(--ink-secondary)]">
                Inspect live status, launch candidate journeys, or manage openings
              </p>
            </div>
            <Link
              href="/openings"
              className="px-3.5 py-1.5 rounded-full bg-white border border-[var(--line)] hover:border-[#0f7466] text-xs font-bold text-[var(--ink-primary)] flex items-center gap-1 transition-colors"
            >
              <span>Manage All</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#0f7466]" />
            </Link>
          </div>

          {filteredOpenings.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-[#f7f3e4] text-[#0f7466] flex items-center justify-center mx-auto">
                <Briefcase className="w-5 h-5" />
              </div>
              <p className="text-sm font-bold text-[var(--ink-primary)]">
                No requisitions match this view
              </p>
              <p className="text-xs text-[var(--ink-secondary)]">
                Create a new job requisition to generate a public candidate application portal.
              </p>
              <Link
                href="/openings?new=1"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0f7466] text-white text-xs font-bold"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create Requisition</span>
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-[var(--line-subtle)]">
              {filteredOpenings.map((opening) => (
                <div
                  key={opening.id}
                  className="px-5 sm:px-6 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[var(--surface-muted)]/60 transition-colors"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-sm text-[var(--ink-primary)]">
                        {opening.title}
                      </span>
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#f7f3e4] text-[#15191e]">
                        {opening.department}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                          opening.status === "Active"
                            ? "bg-[#cbece4] text-[#0f7466]"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {opening.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--ink-secondary)]">
                      <span>{opening.location}</span>
                      <span>&middot;</span>
                      <span>Min {opening.min_experience_years || 0}+ yrs</span>
                      <span>&middot;</span>
                      <span>Target {opening.target_hires} hires</span>
                      <span>&middot;</span>
                      <span>Deadline {opening.end_date}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="text-right pr-2 mr-1">
                      <span className="text-base font-bold text-[var(--ink-primary)] tabular-nums block leading-none">
                        {opening.applicant_count || 0}
                      </span>
                      <span className="text-[10px] font-semibold text-[var(--ink-muted)] uppercase">
                        Applicants
                      </span>
                    </div>

                    <Link
                      href={`/openings/${opening.id}/status`}
                      className="px-3.5 py-1.5 rounded-full border border-[var(--line)] bg-[var(--surface-card)] hover:bg-[var(--surface-muted)] text-xs font-bold text-[var(--ink-primary)] flex items-center gap-1.5 transition-colors"
                    >
                      <Activity className="w-3.5 h-3.5 text-[#0d3f8a]" />
                      <span>Status</span>
                    </Link>

                    <Link
                      href={`/openings/${opening.id}/review`}
                      className="px-4 py-1.5 rounded-full bg-[#0f7466] hover:bg-[#0b5c51] text-white text-xs font-bold flex items-center gap-1 transition-colors"
                    >
                      <span>Review</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleToggleClose(opening.id, opening.status)}
                      className="px-3 py-1.5 rounded-full border border-[var(--line)] text-xs font-semibold text-[var(--ink-secondary)] hover:bg-[var(--surface-muted)] cursor-pointer"
                    >
                      {opening.status === "Closed" ? "Reopen" : "Close"}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteOpening(opening.id, opening.title)}
                      className="w-8 h-8 rounded-full border border-[var(--line)] hover:border-rose-300 hover:bg-rose-50 flex items-center justify-center text-rose-500 transition-colors cursor-pointer"
                      title="Delete requisition permanently"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <PurgeAllModal
        isOpen={isPurgeModalOpen}
        onClose={() => setIsPurgeModalOpen(false)}
        onSuccess={loadAllData}
      />
    </RecruiterShell>
  );
}
