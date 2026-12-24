import React from "react";

interface BarMeterProps {
  label: string;
  value: number; // 0 to 100
  color?: string;
  sublabel?: string;
}

export const BarMeter: React.FC<BarMeterProps> = ({
  label,
  value,
  color = "bg-blue-600",
  sublabel,
}) => {
  const clamped = Math.min(Math.max(value, 0), 100);

  return (
    <div className="w-full space-y-1.5">
      <div className="flex justify-between items-center text-xs">
        <span className="font-medium text-slate-700">{label}</span>
        <div className="flex items-center gap-1.5">
          {sublabel && <span className="text-slate-400 text-[11px]">{sublabel}</span>}
          <span className="font-semibold text-slate-900">{clamped.toFixed(1)}%</span>
        </div>
      </div>
      <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200/60">
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${color}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
};
