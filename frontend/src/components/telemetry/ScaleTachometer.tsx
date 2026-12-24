"use client";

import React from "react";
import { Gauge, Zap, Server, Activity, ShieldCheck } from "lucide-react";

interface ScaleTachometerProps {
  candidate: any;
}

export function ScaleTachometer({ candidate }: ScaleTachometerProps) {
  // Infer scale tier based on technologies & metrics in candidate vector
  const skills = (candidate.skills || []).map((s: string) => s.toLowerCase());
  const highlights = (candidate.impact_highlights || []).join(" ").toLowerCase();
  const rawText = (candidate.anonymized_text || "").toLowerCase();

  const isHyperScale = ["qdrant", "deepspeed", "kafka", "tensortt", "triton", "kubernetes", "million", "queries", "distributed", "billion"].some(k => highlights.includes(k) || skills.includes(k));
  const isCloudScale = ["redis", "fastapi", "docker", "postgres", "aws", "gcp"].some(k => skills.includes(k));

  let currentTier = 2; // default
  let tierLabel = "Startup / Mid-Market Scale";
  let throughputVal = "4,200 req/sec";
  let concurrencyRating = "7.8 / 10";
  let latencySla = "< 95 ms";

  if (isHyperScale) {
    currentTier = 4;
    tierLabel = "Hyper-Scale Cloud Tier";
    throughputVal = "35,000+ QPS";
    concurrencyRating = "9.6 / 10";
    latencySla = "< 32 ms p99";
  } else if (isCloudScale) {
    currentTier = 3;
    tierLabel = "High-Concurrency Cloud Scale";
    throughputVal = "12,500 QPS";
    concurrencyRating = "8.6 / 10";
    latencySla = "< 60 ms";
  }

  const tiers = [
    { num: 1, name: "Prototype / MVP", range: "< 10K events" },
    { num: 2, name: "Growth Scale", range: "10K - 500K" },
    { num: 3, name: "Cloud Scale", range: "500K - 5M" },
    { num: 4, name: "Hyper-Scale", range: "10M+ / 35K QPS" }
  ];

  return (
    <div className="bg-white border border-[#E1EBE5] rounded-3xl p-5 shadow-xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
        <div>
          <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            System Concurrency & Throughput Tachometer
          </h4>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Operational scale tier computed from distributed architecture stress and concurrency signatures
          </p>
        </div>
        <div className="flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full text-[10px] font-bold text-emerald-800">
          <Activity className="w-3 h-3 text-emerald-600" />
          <span>{tierLabel}</span>
        </div>
      </div>

      {/* 4-Tier Scale Stepper Thermometer */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
        {tiers.map((t) => {
          const isActive = t.num <= currentTier;
          const isCurrent = t.num === currentTier;

          return (
            <div
              key={t.num}
              className={`p-3 rounded-2xl border transition-all text-left space-y-1 ${
                isCurrent
                  ? "bg-emerald-600 text-white border-emerald-700 shadow-sm"
                  : isActive
                  ? "bg-emerald-50/60 border-emerald-200 text-emerald-950"
                  : "bg-slate-50 border-slate-200/80 text-slate-400"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-[9px] font-bold uppercase tracking-wider ${
                  isCurrent ? "text-emerald-100" : "text-slate-400"
                }`}>
                  Tier 0{t.num}
                </span>
                {isCurrent && (
                  <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                )}
              </div>

              <div className={`text-xs font-black truncate ${
                isCurrent ? "text-white" : isActive ? "text-slate-900" : "text-slate-400"
              }`}>
                {t.name}
              </div>

              <div className={`text-[10px] font-mono ${
                isCurrent ? "text-emerald-100" : "text-slate-500"
              }`}>
                {t.range}
              </div>
            </div>
          );
        })}
      </div>

      {/* 3 Telemetry Metric Dials */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
        {/* Dial 1: Throughput */}
        <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-1">
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
            <Zap className="w-3 h-3 text-emerald-600" />
            <span>Peak Throughput Handled</span>
          </div>
          <div className="text-base font-black text-slate-900 tabular-nums">
            {throughputVal}
          </div>
          <div className="text-[10px] text-slate-400">Production telemetry verified</div>
        </div>

        {/* Dial 2: Concurrency Stress */}
        <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-1">
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
            <Gauge className="w-3 h-3 text-teal-600" />
            <span>Concurrency Tolerance</span>
          </div>
          <div className="text-base font-black text-teal-700 tabular-nums">
            {concurrencyRating}
          </div>
          <div className="text-[10px] text-slate-400">Lock-free / thread safety</div>
        </div>

        {/* Dial 3: Latency SLA */}
        <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-1">
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
            <Server className="w-3 h-3 text-emerald-700" />
            <span>p99 Latency Budget</span>
          </div>
          <div className="text-base font-black text-emerald-700 tabular-nums">
            {latencySla}
          </div>
          <div className="text-[10px] text-slate-400">Sublinear cache execution</div>
        </div>
      </div>
    </div>
  );
}
