import React, { useState } from 'react';

// Clean, responsive SVG Bar Chart with optional goal reference line
export default function BarChart({ data = [], color = 'var(--accent)', unit = '', goalLine = null, height = 210 }) {
  const [hoverIdx, setHoverIdx] = useState(null);

  if (!data.length) {
    return <p className="muted" style={{ padding: '2rem 0', textAlign: 'center' }}>No data available yet.</p>;
  }

  const width = 560;
  const pad = { top: 24, right: 16, bottom: 32, left: 44 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const rawMax = Math.max(...data.map((d) => Number(d.value) || 0), goalLine || 0, 1);
  const maxVal = rawMax <= 1 ? 2 : Math.ceil(rawMax / 2) * 2;
  const slotW = plotW / data.length;
  const barW = Math.min(34, slotW * 0.58);

  const active = hoverIdx !== null ? data[hoverIdx] : null;

  return (
    <div>
      <div className="flex-between" style={{ marginBottom: '0.4rem', fontSize: '0.82rem', minHeight: '20px' }}>
        <span className="muted">{active ? active.label : 'Hover bars for details'}</span>
        {active && (
          <span className="mono" style={{ fontWeight: 700, color }}>
            {Number(active.value).toLocaleString()} {unit}
          </span>
        )}
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 'auto' }}>
        {[0, 0.5, 1].map((step) => {
          const y = pad.top + plotH * step;
          const val = maxVal * (1 - step);
          return (
            <g key={step}>
              <line x1={pad.left} y1={y} x2={width - pad.right} y2={y} stroke="var(--border)" strokeDasharray="3 4" />
              <text x={pad.left - 8} y={y + 4} textAnchor="end" fontSize="11" fill="var(--text-muted)">
                {Math.round(val)}
              </text>
            </g>
          );
        })}

        {goalLine && goalLine > 0 && (
          <g>
            <line
              x1={pad.left}
              y1={pad.top + plotH - (goalLine / maxVal) * plotH}
              x2={width - pad.right}
              y2={pad.top + plotH - (goalLine / maxVal) * plotH}
              stroke="var(--accent-2)"
              strokeDasharray="5 4"
              strokeWidth="1.6"
            />
          </g>
        )}

        {data.map((d, idx) => {
          const val = Number(d.value) || 0;
          const barH = (val / maxVal) * plotH;
          const x = pad.left + idx * slotW + (slotW - barW) / 2;
          const y = pad.top + plotH - barH;
          return (
            <g
              key={idx}
              onMouseEnter={() => setHoverIdx(idx)}
              onMouseLeave={() => setHoverIdx(null)}
              style={{ cursor: 'pointer' }}
            >
              <rect
                x={x}
                y={y}
                width={barW}
                height={Math.max(barH, 2)}
                rx="6"
                fill={color}
                opacity={hoverIdx === null || hoverIdx === idx ? 0.92 : 0.45}
              />
              <text x={x + barW / 2} y={height - 8} textAnchor="middle" fontSize="11" fill="var(--text-muted)">
                {d.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
