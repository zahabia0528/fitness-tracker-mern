import React, { useRef } from 'react';

// Lightweight 3D parallax stage for hero visuals & floating badges (preserve-3d + translateZ)
export default function Tilt3D({ children, className = '', maxTilt = 8 }) {
  const stageRef = useRef(null);

  function handleMouseMove(e) {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;

    el.style.setProperty('--rx', `${(-py * maxTilt * 2).toFixed(2)}deg`);
    el.style.setProperty('--ry', `${(px * maxTilt * 2).toFixed(2)}deg`);
    el.style.setProperty('--glare-x', `${((px + 0.5) * 100).toFixed(1)}%`);
    el.style.setProperty('--glare-y', `${((py + 0.5) * 100).toFixed(1)}%`);
  }

  function handleMouseLeave() {
    const el = stageRef.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  }

  return (
    <div className="tilt-3d-perspective">
      <div
        ref={stageRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className={`tilt-3d-stage ${className}`}
      >
        {children}
      </div>
    </div>
  );
}
