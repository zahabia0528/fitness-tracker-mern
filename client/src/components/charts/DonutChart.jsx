import React from 'react';

// Clean SVG Donut Chart for Macronutrient Breakdown (Protein / Carbs / Fat)
export default function DonutChart({ protein = 0, carbs = 0, fat = 0 }) {
  const total = protein + carbs + fat;
  const segments = [
    { label: 'Protein', value: protein, color: '#059669' },
    { label: 'Carbs', value: carbs, color: '#7c3aed' },
    { label: 'Fat', value: fat, color: '#d97706' },
  ];

  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
      <svg width="150" height="150" viewBox="0 0 150 150">
        <circle cx="75" cy="75" r={radius} fill="none" stroke="var(--border)" strokeWidth="16" />
        {total > 0 &&
          segments.map((seg) => {
            const pct = seg.value / total;
            const dash = pct * circumference;
            const currentOffset = offset;
            offset += dash;
            return (
              <circle
                key={seg.label}
                cx="75"
                cy="75"
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth="16"
                strokeDasharray={`${dash} ${circumference - dash}`}
                strokeDashoffset={-currentOffset}
                transform="rotate(-90 75 75)"
              />
            );
          })}
        <text x="75" y="71" textAnchor="middle" fontSize="18" fontWeight="800" fill="var(--text)">
          {Math.round(total)}g
        </text>
        <text x="75" y="89" textAnchor="middle" fontSize="11" fill="var(--text-muted)">
          Total Macros
        </text>
      </svg>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', minWidth: '140px' }}>
        {segments.map((seg) => {
          const pct = total > 0 ? Math.round((seg.value / total) * 100) : 0;
          return (
            <div key={seg.label} className="flex-between" style={{ fontSize: '0.86rem' }}>
              <span className="flex-row" style={{ gap: '0.45rem' }}>
                <span style={{ width: 10, height: 10, borderRadius: 99, background: seg.color }} />
                {seg.label}
              </span>
              <span className="mono" style={{ fontWeight: 700 }}>
                {Math.round(seg.value)}g <span className="muted">({pct}%)</span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
