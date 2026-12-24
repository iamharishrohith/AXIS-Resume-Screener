"use client";

import React from "react";
import { Sparkles, ShieldCheck } from "lucide-react";

interface ArchetypeHexagonProps {
  candidate: any;
  size?: number;
}

export function ArchetypeHexagon({ candidate, size = 260 }: ArchetypeHexagonProps) {
  // Infer 6-dimensional engineering archetype from candidate telemetry
  const skills = (candidate.skills || []).map((s: string) => s.toLowerCase());
  const exp = candidate.total_experience_years || 2.0;

  // 1. System Architect (Distributed DBs, caching, schema design, microservices)
  const archKeywords = ["postgres", "redis", "fastapi", "django", "distributed", "microservices", "sql", "system design", "database", "grpc", "kafka", "rest"];
  const archCount = skills.filter((s: string) => archKeywords.some(k => s.includes(k))).length;
  const valArch = Math.min(Math.max(archCount * 18 + 40, 35), 98);

  // 2. Algorithm & AI (PyTorch, TensorFlow, NLP, Transformers, Scikit-learn)
  const aiKeywords = ["pytorch", "tensorflow", "deep learning", "nlp", "llm", "transformers", "scikit-learn", "machine learning", "rag", "vector"];
  const aiCount = skills.filter((s: string) => aiKeywords.some(k => s.includes(k))).length;
  const valAI = Math.min(Math.max(aiCount * 18 + 35, 30), 99);

  // 3. Product Crafter (Frontend, Next.js, UI, UX, React, Tailwind, Mobile)
  const prodKeywords = ["next.js", "react", "tailwind", "ui", "ux", "frontend", "typescript", "vue", "javascript", "css", "html"];
  const prodCount = skills.filter((s: string) => prodKeywords.some(k => s.includes(k))).length;
  const valProd = Math.min(Math.max(prodCount * 22 + 25, 20), 95);

  // 4. Execution Velocity (Hackathons, rapid projects, shipping velocity)
  const hackathons = candidate.hackathons?.length || 0;
  const projects = candidate.projects?.length || 0;
  const valVelocity = Math.min(Math.max(hackathons * 25 + projects * 15 + 45, 40), 96);

  // 5. Technical Leadership (Mentoring, team lead, seniority)
  const isLead = ["lead", "principal", "staff", "senior"].some(l => (candidate.seniority_level || "").toLowerCase().includes(l));
  const valLead = Math.min(Math.max(exp * 7 + (isLead ? 35 : 15), 25), 95);

  // 6. Infra & SRE (Kubernetes, Docker, AWS, GCP, CI/CD, Terraform)
  const infraKeywords = ["docker", "kubernetes", "aws", "gcp", "azure", "ci/cd", "devops", "cloud", "terraform", "sre", "linux"];
  const infraCount = skills.filter((s: string) => infraKeywords.some(k => s.includes(k))).length;
  const valInfra = Math.min(Math.max(infraCount * 20 + 35, 25), 95);

  const axes = [
    { label: "System Architect", val: valArch },
    { label: "Algorithm & AI", val: valAI },
    { label: "Product Crafter", val: valProd },
    { label: "Execution Velocity", val: valVelocity },
    { label: "Tech Leadership", val: valLead },
    { label: "Infra & SRE", val: valInfra }
  ];

  // Hexagon Geometry (Center 130, 130, Radius 95)
  const center = 130;
  const radius = 90;
  const numAxes = 6;
  const angleStep = (2 * Math.PI) / numAxes;

  const getCoordinates = (axisIndex: number, valuePct: number) => {
    const angle = axisIndex * angleStep - Math.PI / 2; // start from top
    const r = (valuePct / 100) * radius;
    return {
      x: center + r * Math.cos(angle),
      y: center + r * Math.sin(angle)
    };
  };

  // Generate Candidate Polygon Points
  const polygonPoints = axes
    .map((axis, i) => {
      const { x, y } = getCoordinates(i, axis.val);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  // Staff Engineer Benchmark Polygon (75% on all)
  const benchmarkPoints = axes
    .map((_, i) => {
      const { x, y } = getCoordinates(i, 72);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <div className="bg-white border border-[#E1EBE5] rounded-3xl p-5 shadow-xs space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
        <div>
          <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            Engineering Archetype & Capability Polygon
          </h4>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Non-textual multi-axis competency silhouette derived from production execution signals
          </p>
        </div>
        <div className="flex items-center gap-3 text-[10px] font-medium text-slate-500">
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-1.5 rounded-full bg-emerald-600" />
            <span className="font-semibold text-slate-800">Candidate Vector</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-0.5 bg-slate-300 border-dashed" />
            <span>Staff Baseline</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row items-center justify-center gap-6 pt-2">
        {/* SVG Hexagon Visual */}
        <div className="relative w-64 h-64 shrink-0 flex items-center justify-center">
          <svg viewBox="0 0 260 260" className="w-full h-full overflow-visible">
            {/* Background concentric reference rings (25%, 50%, 75%, 100%) */}
            {[0.25, 0.5, 0.75, 1.0].map((level, ringIdx) => {
              const ringPoints = Array.from({ length: 6 })
                .map((_, i) => {
                  const angle = i * angleStep - Math.PI / 2;
                  const r = radius * level;
                  return `${(center + r * Math.cos(angle)).toFixed(1)},${(center + r * Math.sin(angle)).toFixed(1)}`;
                })
                .join(" ");
              return (
                <polygon
                  key={ringIdx}
                  points={ringPoints}
                  fill="none"
                  stroke="#E1EBE5"
                  strokeWidth="1"
                  strokeDasharray={ringIdx === 2 ? "3,3" : "none"}
                />
              );
            })}

            {/* Axis Spoke Lines */}
            {Array.from({ length: 6 }).map((_, i) => {
              const angle = i * angleStep - Math.PI / 2;
              const x2 = center + radius * Math.cos(angle);
              const y2 = center + radius * Math.sin(angle);
              return (
                <line
                  key={i}
                  x1={center}
                  y1={center}
                  x2={x2}
                  y2={y2}
                  stroke="#E1EBE5"
                  strokeWidth="1"
                />
              );
            })}

            {/* Benchmark Polygon */}
            <polygon
              points={benchmarkPoints}
              fill="none"
              stroke="#94a3b8"
              strokeWidth="1.2"
              strokeDasharray="4,3"
            />

            {/* Candidate Filled Polygon */}
            <polygon
              points={polygonPoints}
              fill="rgba(5, 150, 105, 0.22)"
              stroke="#059669"
              strokeWidth="2.5"
              className="transition-all duration-700 ease-out"
            />

            {/* Node Dot Markers */}
            {axes.map((axis, i) => {
              const { x, y } = getCoordinates(i, axis.val);
              return (
                <circle
                  key={i}
                  cx={x}
                  cy={y}
                  r="4"
                  fill="#059669"
                  stroke="#ffffff"
                  strokeWidth="2"
                  className="transition-all duration-700"
                />
              );
            })}
          </svg>
        </div>

        {/* Axis Metric Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 w-full text-xs">
          {axes.map((ax, idx) => (
            <div key={idx} className="p-2.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider truncate">
                  {ax.label}
                </span>
                <span className="text-xs font-black text-emerald-700 tabular-nums">
                  {ax.val}%
                </span>
              </div>
              <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-600 rounded-full transition-all duration-700"
                  style={{ width: `${ax.val}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
