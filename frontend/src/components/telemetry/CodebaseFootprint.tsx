"use client";

import React, { useState } from "react";
import { Layers, Terminal, Sparkles } from "lucide-react";

interface CodebaseFootprintProps {
  candidate: any;
}

export function CodebaseFootprint({ candidate }: CodebaseFootprintProps) {
  const skills = (candidate.skills || []).map((s: string) => s.toLowerCase());

  // Compute breakdown percentages from skills distribution
  const hasAI = skills.some((s: string) => ["pytorch", "tensorflow", "deep learning", "nlp", "llm", "transformers", "rag"].some(k => s.includes(k)));
  const hasFrontend = skills.some((s: string) => ["react", "next.js", "tailwind", "ui", "vue", "frontend", "typescript"].some(k => s.includes(k)));
  const hasInfra = skills.some((s: string) => ["docker", "kubernetes", "aws", "gcp", "ci/cd", "terraform"].some(k => s.includes(k)));

  let backendPct = 52;
  let aiPct = hasAI ? 28 : 10;
  let infraPct = hasInfra ? 14 : 10;
  let uiPct = hasFrontend ? 6 : 28;

  // Normalize to 100%
  const total = backendPct + aiPct + infraPct + uiPct;
  backendPct = Math.round((backendPct / total) * 100);
  aiPct = Math.round((aiPct / total) * 100);
  infraPct = Math.round((infraPct / total) * 100);
  uiPct = 100 - (backendPct + aiPct + infraPct);

  const segments = [
    {
      name: "Backend Core & Systems",
      pct: backendPct,
      color: "bg-emerald-600",
      textColor: "text-emerald-700",
      bgColor: "bg-emerald-50",
      borderColor: "border-emerald-200",
      details: "Distributed APIs, Transaction isolation, Schema design, Microservices"
    },
    {
      name: "AI / Inference Pipelines",
      pct: aiPct,
      color: "bg-teal-500",
      textColor: "text-teal-700",
      bgColor: "bg-teal-50",
      borderColor: "border-teal-200",
      details: "Embedding index, Vector retrieval, Model fine-tuning, Quantization"
    },
    {
      name: "Cloud Infra & SRE",
      pct: infraPct,
      color: "bg-slate-700",
      textColor: "text-slate-700",
      bgColor: "bg-slate-100",
      borderColor: "border-slate-300",
      details: "Container orchestration, Helm charts, CI/CD pipelines, Observability"
    },
    {
      name: "Client Presentation UI",
      pct: uiPct,
      color: "bg-emerald-400",
      textColor: "text-emerald-600",
      bgColor: "bg-emerald-50/50",
      borderColor: "border-emerald-100",
      details: "State orchestration, Component architecture, Telemetry tracking"
    }
  ];

  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  return (
    <div className="bg-white border border-[#E1EBE5] rounded-3xl p-5 shadow-xs space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
        <div>
          <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            Cumulative Codebase Time-Share Footprint
          </h4>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Engineering effort allocation synthesized from project commits and domain execution frequency
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-500">
          <Terminal className="w-3 h-3 text-slate-400" />
          <span>Full-Stack Synthesized</span>
        </div>
      </div>

      {/* Multi-Color Segmented Spectrum Bar */}
      <div className="h-3.5 w-full bg-slate-100 rounded-full overflow-hidden flex shadow-inner">
        {segments.map((seg, idx) => (
          <div
            key={idx}
            onMouseEnter={() => setHoveredIdx(idx)}
            onMouseLeave={() => setHoveredIdx(null)}
            className={`h-full ${seg.color} transition-all duration-300 cursor-pointer ${
              hoveredIdx === idx ? "opacity-100 scale-y-110" : "opacity-90"
            }`}
            style={{ width: `${seg.pct}%` }}
            title={`${seg.name}: ${seg.pct}%`}
          />
        ))}
      </div>

      {/* Segment Distribution Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs pt-1">
        {segments.map((seg, idx) => (
          <div
            key={idx}
            onMouseEnter={() => setHoveredIdx(idx)}
            onMouseLeave={() => setHoveredIdx(null)}
            className={`p-3 rounded-2xl border transition-all cursor-pointer ${
              hoveredIdx === idx
                ? "border-emerald-500 shadow-xs bg-emerald-50/50"
                : `${seg.bgColor} ${seg.borderColor}`
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: seg.color.replace('bg-', '') }} />
              <span className={`text-xs font-black tabular-nums ${seg.textColor}`}>
                {seg.pct}%
              </span>
            </div>
            <div className="font-bold text-slate-900 text-[11px] truncate">
              {seg.name}
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5 line-clamp-1">
              {seg.details}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
