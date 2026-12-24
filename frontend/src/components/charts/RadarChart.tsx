import React from "react";

interface RadarChartProps {
  data: {
    core_skills: number;
    adjacent_potential: number;
    domain_seniority: number;
    quantified_impact: number;
    academic_foundation: number;
  };
  size?: number;
}

export const RadarChart: React.FC<RadarChartProps> = ({ data, size = 220 }) => {
  const center = size / 2;
  const radius = size * 0.38;

  // 5 dimensions arranged in clockwise angles
  const labels = [
    { key: "core_skills", name: "Core Skills", angle: -Math.PI / 2 },
    { key: "adjacent_potential", name: "Adjacent Skills", angle: -Math.PI / 2 + (2 * Math.PI) / 5 },
    { key: "domain_seniority", name: "Seniority", angle: -Math.PI / 2 + (4 * Math.PI) / 5 },
    { key: "quantified_impact", name: "Impact", angle: -Math.PI / 2 + (6 * Math.PI) / 5 },
    { key: "academic_foundation", name: "Academic", angle: -Math.PI / 2 + (8 * Math.PI) / 5 },
  ];

  // Concentric polygon background grids (25%, 50%, 75%, 100%)
  const gridLevels = [0.25, 0.5, 0.75, 1.0];

  const getCoordinates = (value: number, angle: number) => {
    const r = (Math.min(Math.max(value, 0), 100) / 100) * radius;
    return {
      x: center + r * Math.cos(angle),
      y: center + r * Math.sin(angle),
    };
  };

  const points = labels
    .map((l) => {
      const val = (data as any)[l.key] || 10;
      const coords = getCoordinates(val, l.angle);
      return `${coords.x},${coords.y}`;
    })
    .join(" ");

  return (
    <div className="flex flex-col items-center">
      <svg width={size} height={size} className="overflow-visible">
        {/* Background Grid Lines */}
        {gridLevels.map((lvl) => {
          const gridPoints = labels
            .map((l) => {
              const coords = getCoordinates(lvl * 100, l.angle);
              return `${coords.x},${coords.y}`;
            })
            .join(" ");
          return (
            <polygon
              key={lvl}
              points={gridPoints}
              fill="none"
              stroke="#E2E8F0"
              strokeWidth="1"
              strokeDasharray={lvl < 1 ? "2 2" : "none"}
            />
          );
        })}

        {/* Axis Spokes */}
        {labels.map((l, i) => {
          const outer = getCoordinates(100, l.angle);
          return (
            <line
              key={i}
              x1={center}
              y1={center}
              x2={outer.x}
              y2={outer.y}
              stroke="#CBD5E1"
              strokeWidth="1"
            />
          );
        })}

        {/* Candidate Data Polygon */}
        <polygon
          points={points}
          fill="rgba(37, 99, 235, 0.18)"
          stroke="#2563EB"
          strokeWidth="2"
        />

        {/* Data Point Markers */}
        {labels.map((l, i) => {
          const val = (data as any)[l.key] || 10;
          const coords = getCoordinates(val, l.angle);
          return (
            <circle
              key={i}
              cx={coords.x}
              cy={coords.y}
              r="3.5"
              fill="#2563EB"
              stroke="#FFFFFF"
              strokeWidth="1.5"
            />
          );
        })}

        {/* Labels */}
        {labels.map((l, i) => {
          const labelDist = radius + 16;
          const lx = center + labelDist * Math.cos(l.angle);
          const ly = center + labelDist * Math.sin(l.angle);
          return (
            <text
              key={i}
              x={lx}
              y={ly}
              textAnchor="middle"
              dominantBaseline="central"
              className="text-[10px] font-semibold fill-slate-600 tracking-tight"
            >
              {l.name}
            </text>
          );
        })}
      </svg>
    </div>
  );
};
