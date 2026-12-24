"use client";

import React, { useState } from "react";
import { Cpu, Server, Database, Layers, ArrowRight, Sparkles, CheckCircle2 } from "lucide-react";

interface ArchitectureBlueprintProps {
  projectTitle: string;
  technologies: string[];
  metrics: string[];
}

export function ArchitectureBlueprint({ projectTitle, technologies = [], metrics = [] }: ArchitectureBlueprintProps) {
  const [activeNode, setActiveNode] = useState<number | null>(null);

  const safeMetrics = (metrics || []).map(m => typeof m === "string" ? m : ((m as any)?.metric || (m as any)?.sentence || ""));

  // Group technologies into typical 4-tier architectural pipeline
  const pipeline = [
    {
      stage: "Client / Presentation",
      icon: Layers,
      color: "border-emerald-200 bg-emerald-50/50 text-emerald-900",
      pillColor: "bg-emerald-600 text-white",
      stack: technologies.filter(t => ["react", "next.js", "vue", "tailwind", "flutter", "typescript", "javascript", "html", "css"].some(k => t.toLowerCase().includes(k)))[0] || technologies[0] || "Frontend UI",
      subtext: "Component architecture & user telemetry"
    },
    {
      stage: "Gateway & Logic",
      icon: Server,
      color: "border-teal-200 bg-teal-50/50 text-teal-900",
      pillColor: "bg-teal-600 text-white",
      stack: technologies.filter(t => ["fastapi", "django", "express", "node", "flask", "go", "spring", "python"].some(k => t.toLowerCase().includes(k)))[0] || technologies[1] || "Core Service",
      subtext: "REST/gRPC endpoints & concurrency control"
    },
    {
      stage: "Distributed State",
      icon: Database,
      color: "border-slate-200 bg-slate-50 text-slate-900",
      pillColor: "bg-slate-800 text-white",
      stack: technologies.filter(t => ["postgres", "redis", "mongodb", "mysql", "pinecone", "sqlite", "kafka"].some(k => t.toLowerCase().includes(k)))[0] || technologies[2] || "Data Store",
      subtext: "Persistent storage, indexing & caching"
    },
    {
      stage: "Engine / Compute",
      icon: Cpu,
      color: "border-emerald-200 bg-emerald-100/40 text-emerald-950",
      pillColor: "bg-emerald-700 text-white",
      stack: technologies.filter(t => ["pytorch", "tensorflow", "scikit-learn", "docker", "kubernetes", "aws", "gcp"].some(k => t.toLowerCase().includes(k)))[0] || technologies[3] || "Inference Engine",
      subtext: "Asynchronous worker queues & processing"
    }
  ];

  return (
    <div className="bg-white border border-[#E1EBE5] rounded-3xl p-5 shadow-xs space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-emerald-600 flex items-center justify-center text-white text-xs">
            <Cpu className="w-3.5 h-3.5" />
          </div>
          <div>
            <h5 className="text-xs font-bold text-slate-900">System Architecture Topology</h5>
            <span className="text-[10px] text-slate-500">{projectTitle}</span>
          </div>
        </div>

        {safeMetrics.length > 0 && safeMetrics[0] && (
          <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-emerald-600" />
            <span>{safeMetrics[0]}</span>
          </span>
        )}
      </div>

      {/* Interactive 4-Stage Architectural Flow */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-1 relative">
        {pipeline.map((node, idx) => {
          const Icon = node.icon;
          const isSelected = activeNode === idx;

          return (
            <div
              key={idx}
              onMouseEnter={() => setActiveNode(idx)}
              onMouseLeave={() => setActiveNode(null)}
              className={`p-3 rounded-2xl border transition-all cursor-pointer relative ${
                isSelected
                  ? "border-emerald-500 shadow-md scale-[1.02] bg-emerald-50/40"
                  : node.color
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                  Tier 0{idx + 1}
                </span>
                <Icon className="w-3.5 h-3.5 text-slate-400" />
              </div>

              <div className="text-xs font-black text-slate-900 truncate">
                {node.stack}
              </div>

              <div className="text-[10px] text-slate-500 mt-0.5 line-clamp-1">
                {node.stage}
              </div>

              {/* Step indicator arrow */}
              {idx < 3 && (
                <div className="hidden sm:block absolute -right-2 top-1/2 -translate-y-1/2 z-10 text-slate-300">
                  <ArrowRight className="w-3 h-3" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
