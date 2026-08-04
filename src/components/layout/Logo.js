import React from 'react';

export default function Logo({ size = 32, className = '' }) {
  return (
    <div className={className} style={{ width: size, height: size, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="32" height="32" rx="10" fill="url(#logo-grad)"/>
        <path d="M10 16L14 20L22 12" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
        <circle cx="23" cy="9" r="3" fill="#abf0ff"/>
        <defs>
          <linearGradient id="logo-grad" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
            <stop stopColor="#6161ff"/>
            <stop offset="0.6" stopColor="#9450fd"/>
            <stop offset="1" stopColor="#3ac9ff"/>
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}
