import React from 'react';

// ReactBits-inspired AnimatedList: staggered spring-like entrance for workout & meal logs
export default function AnimatedList({ items = [], renderItem, emptyText = 'No items yet.' }) {
  if (!items.length) {
    return <p className="muted" style={{ padding: '0.5rem 0' }}>{emptyText}</p>;
  }
  return (
    <div className="animated-list">
      {items.map((item, idx) => (
        <div
          key={item._id || item.id || idx}
          className="animated-list-item"
          style={{ animationDelay: `${Math.min(idx * 55, 380)}ms` }}
        >
          {renderItem(item, idx)}
        </div>
      ))}
    </div>
  );
}
