import React, { useState } from 'react';

// Clean, responsive SVG Line/Area chart with interactive hover readout
export default function LineChart({ data = [], color = 'var(--accent)', unit = '', height = 210 }) {
  const [hoverIdx, setHoverIdx] = useState(null);

  if (!data.length) {
    return <p className="muted" style={{ padding: '2rem 0', textAlign: 'center' }}>Log entries to see trend graph.</p>;
  }

  const width = 560;
  const pad = { top: 24, right: 20, bottom: 32, left: 46 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const values = data.map((d) => Number(d.value) || 0);
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const spread = maxVal - minVal;
  const paddingVal = spread === 0 ? Math.max(2, Math.abs(maxVal) * 0.05) : spread * 0.15;
  const yMin = Math.max(0, minVal - paddingVal);
  const yMax = maxVal + paddingVal;
  const ySpan = yMax - yMin || 1;
  const tickDecimals = ySpan < 4 ? 1 : 0;

  const points = data.map((d, i) => {
    const x = pad.left + (data.length === 1 ? plotW / 2 : (i / (data.length - 1)) * plotW);
    const y = pad.top + plotH - (((Number(d.value) || 0) - yMin) / ySpan) * plotH;
    return { x, y, label: d.label, value: Number(d.value) || 0 };
  });

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${pad.top + plotH} L ${points[0].x} ${pad.top + plotH} Z`;
  const active = hoverIdx !== null ? points[hoverIdx] : points[points.length - 1];

  return (
    <div>
      <div className="flex-between" style={{ marginBottom: '0.4rem', fontSize: '0.82rem' }}>
        <span className="muted">{active.label}</span>
        <span className="mono" style={{ fontWeight: 700, color }}>
          {active.value.toFixed(1)} {unit}
        </span>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 'auto', overflow: 'visible' }}>
        {[0, 0.5, 1].map((step) => {
          const y = pad.top + plotH * step;
          const val = yMax - ySpan * step;
          return (
            <g key={step}>
              <line x1={pad.left} y1={y} x2={width - pad.right} y2={y} stroke="var(--border)" strokeDasharray="3 4" />
              <text x={pad.left - 8} y={y + 4} textAnchor="end" fontSize="11" fill="var(--text-muted)">
                {val.toFixed(tickDecimals)}
              </text>
            </g>
          );
        })}

        <path d={areaPath} fill={color} opacity="0.12" />
        <path d={linePath} fill="none" stroke={color} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />

        {points.map((p, idx) => (
          <g key={idx} onMouseEnter={() => setHoverIdx(idx)} onMouseLeave={() => setHoverIdx(null)} style={{ cursor: 'pointer' }}>
            <circle cx={p.x} cy={p.y} r={hoverIdx === idx ? 6 : 4} fill="var(--card)" stroke={color} strokeWidth="2.5" />
            {(data.length <= 7 || idx % Math.ceil(data.length / 6) === 0 || idx === data.length - 1) && (
              <text x={p.x} y={height - 8} textAnchor="middle" fontSize="11" fill="var(--text-muted)">
                {p.label}
              </text>
            )}
          </g>
        ))}
      </svg>
    </div>
  );
}
