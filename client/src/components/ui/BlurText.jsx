import React from 'react';

// ReactBits-inspired BlurText: smoothly reveals heading words from blur to crisp focus
export default function BlurText({ text, className = '', delayStep = 70 }) {
  const words = String(text || '').split(' ');
  return (
    <span className={`blur-text ${className}`}>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="blur-text-word"
          style={{ animationDelay: `${idx * delayStep}ms` }}
        >
          {word}
        </span>
      ))}
    </span>
  );
}
