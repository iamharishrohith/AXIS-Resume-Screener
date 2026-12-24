import React from "react";

interface DistributionProps {
  distribution: {
    topTier: number; // 85-100%
    qualified: number; // 70-84%
    potential: number; // 50-69%
    underqualified: number; // < 50%
  };
  total: number;
}

export const DistributionGraph: React.FC<DistributionProps> = ({ distribution, total }) => {
  const tiers = [
    { label: "Top Match (85%+)", count: distribution.topTier, color: "bg-emerald-500", text: "text-emerald-700" },
    { label: "Qualified (70-84%)", count: distribution.qualified, color: "bg-blue-500", text: "text-blue-700" },
    { label: "Adjacent (50-69%)", count: distribution.potential, color: "bg-amber-500", text: "text-amber-700" },
    { label: "Low Fit (<50%)", count: distribution.underqualified, color: "bg-slate-400", text: "text-slate-600" },
  ];

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
      <div className="flex justify-between items-center">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Candidate Match Distribution
        </h4>
        <span className="text-xs font-medium text-slate-400">
          Total Screened: {total}
        </span>
      </div>

      {/* Segmented Progress Bar */}
      <div className="h-3 w-full bg-slate-100 rounded-full flex overflow-hidden border border-slate-200/80">
        {tiers.map((t, i) => {
          const pct = total > 0 ? (t.count / total) * 100 : 0;
          if (pct === 0) return null;
          return (
            <div
              key={i}
              className={`${t.color} h-full transition-all duration-300`}
              style={{ width: `${pct}%` }}
              title={`${t.label}: ${t.count}`}
            />
          );
        })}
      </div>

      {/* Legend Grid */}
      <div className="grid grid-cols-2 gap-3 pt-1">
        {tiers.map((t, i) => {
          const pct = total > 0 ? ((t.count / total) * 100).toFixed(0) : 0;
          return (
            <div key={i} className="flex items-center gap-2 text-xs">
              <span className={`w-2.5 h-2.5 rounded-full ${t.color}`} />
              <span className="text-slate-600 font-medium">{t.label}:</span>
              <span className={`font-semibold ${t.text}`}>
                {t.count} ({pct}%)
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
