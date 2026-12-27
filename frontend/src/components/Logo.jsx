import React from 'react';

/**
 * BuddyConnect logo mark — a network of connected "buddy" avatars
 * inside a branded gradient rounded square.
 */
export default function Logo({ size = 40, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      className={className}
      role="img"
      aria-label="BuddyConnect logo"
    >
      <defs>
        <linearGradient id="buddyconnect-logo-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#1e56a0" />
        </linearGradient>
      </defs>

      {/* Rounded square base */}
      <rect width="48" height="48" rx="13" fill="url(#buddyconnect-logo-grad)" />

      {/* Connection lines between buddies */}
      <g
        stroke="#ffffff"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.9"
        fill="none"
      >
        <line x1="24" y1="15.5" x2="12.5" y2="29.5" />
        <line x1="24" y1="15.5" x2="35.5" y2="29.5" />
        <line x1="12.5" y1="29.5" x2="35.5" y2="29.5" />
      </g>

      {/* Buddy avatar nodes: white ring + brand-blue center */}
      <g>
        <circle cx="24" cy="15.5" r="5.6" fill="#ffffff" />
        <circle cx="24" cy="15.5" r="2.6" fill="#1e56a0" />

        <circle cx="12.5" cy="29.5" r="5.6" fill="#ffffff" />
        <circle cx="12.5" cy="29.5" r="2.6" fill="#1e56a0" />

        <circle cx="35.5" cy="29.5" r="5.6" fill="#ffffff" />
        <circle cx="35.5" cy="29.5" r="2.6" fill="#1e56a0" />
      </g>
    </svg>
  );
}
