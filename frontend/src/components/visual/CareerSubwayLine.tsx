"use client";

import React from "react";
import { Briefcase, Zap, MapPin, Calendar, Award, ArrowUpRight } from "lucide-react";

interface CareerSubwayLineProps {
  workHistory: any[];
  totalYears: number;
  seniorityLevel: string;
}

export function CareerSubwayLine({ workHistory = [], totalYears = 2.0, seniorityLevel }: CareerSubwayLineProps) {
  if (!workHistory || workHistory.length === 0) {
    return (
      <div className="p-8 text-center text-xs text-slate-400 bg-slate-50 rounded-2xl border border-slate-200">
        No chronological employment intervals detected in parsed text.
      </div>
    );
  }

  return (
    <div className="bg-white border border-[#E1EBE5] rounded-3xl p-6 shadow-xs space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
        <div>
          <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            Career Journey & Promotion Velocity Metro Line
          </h4>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Temporal station map showing tenure duration, title progression, and promotion cadence
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold text-slate-800 bg-slate-100 border border-slate-200 px-2.5 py-0.5 rounded-full">
            {totalYears} Years Net Union
          </span>
          <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full flex items-center gap-1">
            <Zap className="w-3 h-3 text-emerald-600" />
            <span>{seniorityLevel}</span>
          </span>
        </div>
      </div>

      {/* Transit Subway Line Track */}
      <div className="relative pl-6 sm:pl-8 space-y-6 before:absolute before:left-2.5 sm:before:left-3.5 before:top-3 before:bottom-3 before:w-1 before:bg-gradient-to-b before:from-emerald-600 before:via-teal-500 before:to-emerald-200">
        {workHistory.map((job, idx) => {
          const isLatest = idx === 0;

          return (
            <div key={idx} className="relative group">
              {/* Station Node Circle */}
              <div className={`absolute -left-6 sm:-left-8 top-1.5 w-6 h-6 rounded-full border-4 border-white shadow-xs flex items-center justify-center transition-transform group-hover:scale-110 ${
                isLatest ? "bg-emerald-600 ring-2 ring-emerald-300" : "bg-teal-600"
              }`}>
                <div className="w-1.5 h-1.5 rounded-full bg-white" />
              </div>

              {/* Station Milestone Content Card */}
              <div className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200/90 hover:border-emerald-300 hover:bg-emerald-50/20 transition-all space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">{job.role}</span>
                      {isLatest && (
                        <span className="text-[9px] font-bold bg-emerald-600 text-white px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                          Current Role
                        </span>
                      )}
                    </div>
                    <div className="text-xs font-semibold text-emerald-800">
                      {job.company} &bull; <span className="text-slate-500 font-normal">{job.role_type || "Full-time"}</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] font-bold text-slate-700 bg-white border border-slate-200 px-2 py-0.5 rounded-md shadow-2xs font-mono">
                      {job.period}
                    </span>
                  </div>
                </div>

                {job.bullets && job.bullets.length > 0 && (
                  <ul className="space-y-1 text-xs text-slate-600 pt-1.5 border-t border-slate-200/50">
                    {job.bullets.map((b: string, bIdx: number) => (
                      <li key={bIdx} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0 mt-1.5" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
