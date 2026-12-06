import React, { useEffect, useState } from 'react';

// ReactBits-inspired CountUp: animates numbers smoothly with ease-out curve
export default function CountUp({ to = 0, duration = 650, decimals = 0, prefix = '', suffix = '' }) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    const target = Number(to) || 0;
    const startTime = performance.now();
    let frameId;

    const tick = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // cubic easeOut
      setValue(target * eased);
      if (progress < 1) frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [to, duration]);

  const safeVal = Object.is(value, -0) || Math.abs(value) < 0.0001 ? 0 : value;
  const formatted = decimals > 0 ? safeVal.toFixed(decimals) : Math.round(safeVal).toLocaleString();
  return (
    <span className="mono">
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}
