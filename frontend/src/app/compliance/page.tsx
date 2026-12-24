"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getRecruiterSession } from "@/lib/auth";
import {
  ShieldCheck,
  RefreshCw,
  Unlock,
  FileCheck,
  Trash2,
  Database,
  History,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import RecruiterShell from "@/components/RecruiterShell";

interface UnmaskAudit {
  id: number;
  timestamp: string;
  candidate_id: string;
  real_name: string;
  recruiter_id: string;
  justification: string;
  score: number;
}

interface ScreeningRun {
  id: number;
  timestamp: string;
  job_title: string;
  candidate_count: number;
  min_exp: number;
  weights_json: string;
  top_candidate_id: string;
  top_score: number;
}

interface ErasureAudit {
  id: number;
  timestamp: string;
  candidate_id: string;
  reason: string;
}

export default function ComplianceLedgerPage() {
  const router = useRouter();
  const [unmaskLogs, setUnmaskLogs] = useState<UnmaskAudit[]>([]);
  const [screeningRuns, setScreeningRuns] = useState<ScreeningRun[]>([]);
  const [erasureLogs, setErasureLogs] = useState<ErasureAudit[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"unmask" | "runs" | "erasure">("unmask");
  const [targetCandidateId, setTargetCandidateId] = useState("");
  const [purgeMsg, setPurgeMsg] = useState<{ text: string; ok: boolean } | null>(null);

  useEffect(() => {
    const session = getRecruiterSession();
    if (!session) {
      router.replace("/login");
      return;
    }
    fetchAuditData();
  }, [router]);

  const fetchAuditData = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://127.0.0.1:8001/api/audit-logs");
      if (res.ok) {
        const data = await res.json();
        setUnmaskLogs(data.unmask_logs || []);
        setScreeningRuns(data.screening_runs || []);
        setErasureLogs(data.erasure_logs || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCandidatePurge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetCandidateId.trim()) return;
    try {
      const res = await fetch(
        `http://127.0.0.1:8001/api/candidate/${encodeURIComponent(targetCandidateId.trim())}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (res.ok && data.status === "success") {
        setPurgeMsg({
          text: `Permanently deleted candidate record: ${targetCandidateId.trim()}`,
          ok: true,
        });
        setTargetCandidateId("");
        fetchAuditData();
      } else {
        setPurgeMsg({
          text: data.detail || "Candidate record not found",
          ok: false,
        });
      }
      setTimeout(() => setPurgeMsg(null), 4500);
    } catch (err) {
      console.error(err);
      setPurgeMsg({ text: "Network error deleting candidate record", ok: false });
    }
  };

  return (
    <RecruiterShell onRefresh={fetchAuditData} isRefreshing={loading} pageTitle="Compliance & Audit">
      <div className="space-y-6 pb-8">
        {/* Warm Sand Header Card */}
        <div className="ordino-sand-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <span className="w-10 h-10 rounded-full bg-[#0f7466] text-white flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-[#15191e]">
                  Compliance &amp; Audit Ledger
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-[#e2f3a8] text-[#15191e] text-[11px] font-bold">
                  SQLite WAL
                </span>
              </div>
              <p className="text-xs text-[#5e6773] mt-0.5">
                Immutable PII unmask logs, screening run weights, and GDPR Right-to-Erasure enforcement
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={fetchAuditData}
            className="px-4 py-2 rounded-full bg-white border border-[#e5e8ed] hover:bg-[#f4f6f8] text-xs font-bold text-[#15191e] flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#0f7466] ${loading ? "animate-spin" : ""}`} />
            <span>Refresh Ledger</span>
          </button>
        </div>

        {/* 3 Pastel KPI Tiles */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-[18px] bg-[#cbece4] p-5 flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-[#15191e]/80 block">
                PII Unmask Events
              </span>
              <span className="text-3xl font-bold text-[#15191e] tabular-nums mt-1 block">
                {unmaskLogs.length}
              </span>
            </div>
            <span className="w-10 h-10 rounded-full bg-white/75 flex items-center justify-center text-[#0f7466]">
              <Unlock className="w-5 h-5" />
            </span>
          </div>

          <div className="rounded-[18px] bg-[#d1e6f8] p-5 flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-[#15191e]/80 block">
                Screening Runs Logged
              </span>
              <span className="text-3xl font-bold text-[#15191e] tabular-nums mt-1 block">
                {screeningRuns.length}
              </span>
            </div>
            <span className="w-10 h-10 rounded-full bg-white/75 flex items-center justify-center text-[#0d3f8a]">
              <History className="w-5 h-5" />
            </span>
          </div>

          <div className="rounded-[18px] bg-[#d2ebcb] p-5 flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-[#15191e]/80 block">
                GDPR Erasure Records
              </span>
              <span className="text-3xl font-bold text-[#15191e] tabular-nums mt-1 block">
                {erasureLogs.length}
              </span>
            </div>
            <span className="w-10 h-10 rounded-full bg-white/75 flex items-center justify-center text-[#0f7466]">
              <FileCheck className="w-5 h-5" />
            </span>
          </div>
        </div>

        {/* GDPR Right-to-Erasure Tool */}
        <div className="ordino-card p-5 sm:p-6 space-y-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-sm font-bold text-[var(--ink-primary)] flex items-center gap-2">
                <Database className="w-4 h-4 text-[#0f7466]" />
                <span>GDPR Right-to-Erasure (Single Candidate Purge)</span>
              </h2>
              <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
                Permanently erase a candidate application by Candidate ID and record an immutable erasure receipt.
              </p>
            </div>

            <form onSubmit={handleCandidatePurge} className="flex items-center gap-2 w-full md:w-auto">
              <input
                type="text"
                value={targetCandidateId}
                onChange={(e) => setTargetCandidateId(e.target.value)}
                placeholder="Enter Candidate ID..."
                className="flex-1 md:w-60 bg-[var(--surface-muted)] border border-[var(--line)] rounded-full px-4 py-2 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[#0f7466]/30"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Erase Record</span>
              </button>
            </form>
          </div>

          {purgeMsg && (
            <div
              className={`px-4 py-2.5 rounded-2xl text-xs font-semibold flex items-center gap-2 ${
                purgeMsg.ok
                  ? "bg-[#cbece4] text-[#0f7466]"
                  : "bg-rose-50 text-rose-700 border border-rose-200"
              }`}
            >
              {purgeMsg.ok ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{purgeMsg.text}</span>
            </div>
          )}
        </div>

        {/* Pill Sub-Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("unmask")}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer border ${
              activeTab === "unmask"
                ? "bg-[#0f7466] text-white border-[#0f7466]"
                : "bg-[var(--surface-card)] text-[var(--ink-secondary)] border-[var(--line)] hover:bg-[var(--surface-muted)]"
            }`}
          >
            Unmask Audit ({unmaskLogs.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("runs")}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer border ${
              activeTab === "runs"
                ? "bg-[#0f7466] text-white border-[#0f7466]"
                : "bg-[var(--surface-card)] text-[var(--ink-secondary)] border-[var(--line)] hover:bg-[var(--surface-muted)]"
            }`}
          >
            Screening Runs ({screeningRuns.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("erasure")}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer border ${
              activeTab === "erasure"
                ? "bg-[#0f7466] text-white border-[#0f7466]"
                : "bg-[var(--surface-card)] text-[var(--ink-secondary)] border-[var(--line)] hover:bg-[var(--surface-muted)]"
            }`}
          >
            GDPR Erasures ({erasureLogs.length})
          </button>
        </div>

        {/* Audit Table Card */}
        <div className="ordino-card overflow-hidden">
          {activeTab === "unmask" && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[var(--surface-muted)] text-[var(--ink-secondary)] uppercase text-[10px] font-bold tracking-wider">
                  <tr>
                    <th className="px-5 py-3">Timestamp</th>
                    <th className="px-5 py-3">Candidate ID</th>
                    <th className="px-5 py-3">Recruiter</th>
                    <th className="px-5 py-3">Justification</th>
                    <th className="px-5 py-3 text-right">Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--line-subtle)]">
                  {unmaskLogs.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-5 py-10 text-center text-[var(--ink-muted)]">
                        No PII unmask events recorded yet.
                      </td>
                    </tr>
                  ) : (
                    unmaskLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-[var(--surface-muted)]/50">
                        <td className="px-5 py-3 font-mono text-[11px] text-[var(--ink-secondary)]">
                          {log.timestamp}
                        </td>
                        <td className="px-5 py-3 font-bold text-[var(--ink-primary)]">
                          {log.candidate_id}
                        </td>
                        <td className="px-5 py-3 text-[var(--ink-secondary)]">{log.recruiter_id}</td>
                        <td className="px-5 py-3 text-[var(--ink-primary)]">{log.justification}</td>
                        <td className="px-5 py-3 text-right font-bold text-[#0f7466]">
                          {log.score}%
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === "runs" && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[var(--surface-muted)] text-[var(--ink-secondary)] uppercase text-[10px] font-bold tracking-wider">
                  <tr>
                    <th className="px-5 py-3">Timestamp</th>
                    <th className="px-5 py-3">Requisition</th>
                    <th className="px-5 py-3">Candidates</th>
                    <th className="px-5 py-3">Min Exp</th>
                    <th className="px-5 py-3 text-right">Top Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--line-subtle)]">
                  {screeningRuns.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-5 py-10 text-center text-[var(--ink-muted)]">
                        No screening runs logged yet.
                      </td>
                    </tr>
                  ) : (
                    screeningRuns.map((run) => (
                      <tr key={run.id} className="hover:bg-[var(--surface-muted)]/50">
                        <td className="px-5 py-3 font-mono text-[11px] text-[var(--ink-secondary)]">
                          {run.timestamp}
                        </td>
                        <td className="px-5 py-3 font-bold text-[var(--ink-primary)]">
                          {run.job_title}
                        </td>
                        <td className="px-5 py-3 text-[var(--ink-secondary)]">
                          {run.candidate_count}
                        </td>
                        <td className="px-5 py-3 text-[var(--ink-secondary)]">{run.min_exp} yrs</td>
                        <td className="px-5 py-3 text-right font-bold text-[#0f7466]">
                          {run.top_score}%
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === "erasure" && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[var(--surface-muted)] text-[var(--ink-secondary)] uppercase text-[10px] font-bold tracking-wider">
                  <tr>
                    <th className="px-5 py-3">Timestamp</th>
                    <th className="px-5 py-3">Candidate ID</th>
                    <th className="px-5 py-3">Reason</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--line-subtle)]">
                  {erasureLogs.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="px-5 py-10 text-center text-[var(--ink-muted)]">
                        No GDPR erasure records logged yet.
                      </td>
                    </tr>
                  ) : (
                    erasureLogs.map((er) => (
                      <tr key={er.id} className="hover:bg-[var(--surface-muted)]/50">
                        <td className="px-5 py-3 font-mono text-[11px] text-[var(--ink-secondary)]">
                          {er.timestamp}
                        </td>
                        <td className="px-5 py-3 font-bold text-[var(--ink-primary)]">
                          {er.candidate_id}
                        </td>
                        <td className="px-5 py-3 text-[var(--ink-secondary)]">{er.reason}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </RecruiterShell>
  );
}
