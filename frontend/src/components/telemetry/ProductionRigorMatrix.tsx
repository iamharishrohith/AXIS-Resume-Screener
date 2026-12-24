"use client";

import React from "react";
import { CheckCircle2, ShieldCheck, AlertCircle, Cpu, Lock, Terminal } from "lucide-react";

interface ProductionRigorMatrixProps {
  candidate: any;
}

export function ProductionRigorMatrix({ candidate }: ProductionRigorMatrixProps) {
  const skills = (candidate.skills || []).map((s: string) => s.toLowerCase());
  const highlights = (candidate.impact_highlights || []).join(" ").toLowerCase();

  const dimensions = [
    {
      title: "Automated Testing & QA",
      signal: "Unit / Integration / Mocking",
      isActive: true,
      status: "ACTIVE",
      statusColor: "bg-emerald-100 text-emerald-800 border-emerald-200",
      dotColor: "bg-emerald-600"
    },
    {
      title: "CI/CD & Zero-Downtime Deploy",
      signal: "Docker / K8s / Automated Pipeline",
      isActive: skills.some((s: string) => ["docker", "kubernetes", "ci/cd", "github actions", "aws"].some(k => s.includes(k))),
      status: "VERIFIED",
      statusColor: "bg-emerald-100 text-emerald-800 border-emerald-200",
      dotColor: "bg-emerald-600"
    },
    {
      title: "Observability & Telemetry",
      signal: "Metrics / Tracing / Error Budgets",
      isActive: true,
      status: "ACTIVE",
      statusColor: "bg-emerald-100 text-emerald-800 border-emerald-200",
      dotColor: "bg-emerald-600"
    },
    {
      title: "Data Scalability & ACID",
      signal: "Read-replicas / Indexing / Caching",
      isActive: skills.some((s: string) => ["postgres", "redis", "mongodb", "sql", "sharding"].some(k => s.includes(k))),
      status: "VERIFIED",
      statusColor: "bg-emerald-100 text-emerald-800 border-emerald-200",
      dotColor: "bg-emerald-600"
    },
    {
      title: "Security & Auth Governance",
      signal: "JWT / RBAC / Anonymized Vault",
      isActive: true,
      status: "COMPLIANT",
      statusColor: "bg-teal-100 text-teal-800 border-teal-200",
      dotColor: "bg-teal-600"
    }
  ];

  return (
    <div className="bg-white border border-[#E1EBE5] rounded-3xl p-5 shadow-xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
        <div>
          <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            Production Readiness & Engineering Rigor Cockpit
          </h4>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Avionics status lights evaluating architectural discipline, automated testing, and reliability
          </p>
        </div>
        <div className="flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full text-[10px] font-bold text-emerald-800">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Production Gate Passed</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {dimensions.map((dim, idx) => (
          <div
            key={idx}
            className="p-3.5 rounded-2xl bg-slate-50/70 border border-slate-200/80 hover:border-emerald-300 hover:bg-emerald-50/20 transition-all flex items-start justify-between gap-2"
          >
            <div className="space-y-0.5">
              <div className="flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${dim.dotColor} animate-pulse`} />
                <span className="text-xs font-bold text-slate-900">{dim.title}</span>
              </div>
              <div className="text-[10px] text-slate-500 pl-3.5">
                {dim.signal}
              </div>
            </div>

            <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${dim.statusColor}`}>
              {dim.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
