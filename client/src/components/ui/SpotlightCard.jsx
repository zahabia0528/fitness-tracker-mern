import React, { useRef } from 'react';

// ReactBits-inspired SpotlightCard upgraded with smooth CSS 3D mouse tilt & glossy glare
export default function SpotlightCard({
  children,
  className = '',
  spotlightColor,
  style = {},
  tilt = true,
  maxTilt = 5,
}) {
  const cardRef = useRef(null);

  function handleMouseMove(e) {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    el.style.setProperty('--spot-x', `${x}px`);
    el.style.setProperty('--spot-y', `${y}px`);

    // Pause 3D tilt while user is actively typing inside a form input in this card
    const active = document.activeElement;
    const isEditing =
      active && el.contains(active) && ['INPUT', 'TEXTAREA', 'SELECT'].includes(active.tagName);

    if (!tilt || isEditing) {
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
      return;
    }

    const px = x / rect.width - 0.5;
    const py = y / rect.height - 0.5;
    const rotateX = (-py * maxTilt * 2).toFixed(2);
    const rotateY = (px * maxTilt * 2).toFixed(2);

    el.style.setProperty('--rx', `${rotateX}deg`);
    el.style.setProperty('--ry', `${rotateY}deg`);
    el.style.setProperty('--tz', '6px');
  }

  function handleMouseLeave() {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
    el.style.setProperty('--tz', '0px');
  }

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`spotlight-card ${tilt ? 'card-3d' : ''} ${className}`}
      style={{ ...(spotlightColor ? { '--spot-color': spotlightColor } : {}), ...style }}
    >
      {children}
    </div>
  );
}
