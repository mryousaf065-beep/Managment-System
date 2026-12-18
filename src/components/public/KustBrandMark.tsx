import React from 'react';

export function KustBrandMark({ className = 'w-9 h-9' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 44 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="kustBurgundyGrad" x1="0" y1="0" x2="44" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7A253D" />
          <stop offset="100%" stopColor="#451322" />
        </linearGradient>
        <linearGradient id="kustGoldGrad" x1="10" y1="6" x2="34" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E5C79C" />
          <stop offset="100%" stopColor="#B8915E" />
        </linearGradient>
      </defs>
      <rect width="44" height="44" rx="11" fill="url(#kustBurgundyGrad)" />
      <rect x="0.75" y="0.75" width="42.5" height="42.5" rx="10.25" stroke="url(#kustGoldGrad)" strokeOpacity="0.6" strokeWidth="1.25" />
      <path
        d="M22 7.5L34 13V22.2C34 29.4 28.8 34.9 22 36.8C15.2 34.9 10 29.4 10 22.2V13L22 7.5Z"
        stroke="url(#kustGoldGrad)"
        strokeWidth="1.65"
        fill="#641E32"
        fillOpacity="0.45"
      />
      <path
        d="M17.2 16.5V27.5M17.2 22L23.6 16.5M20 19.7L24.8 27.5"
        stroke="#F4EBDD"
        strokeWidth="2.15"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="27.8" cy="17.2" r="2" fill="#D4AF7F" />
    </svg>
  );
}
