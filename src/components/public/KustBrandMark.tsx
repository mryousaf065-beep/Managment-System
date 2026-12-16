import React from 'react';

export function KustBrandMark({ className = 'w-9 h-9' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="10" fill="#0F294A" />
      <path
        d="M20 7L31 12.2V20.5C31 26.9 26.2 31.8 20 33.5C13.8 31.8 9 26.9 9 20.5V12.2L20 7Z"
        stroke="#93C5FD"
        strokeWidth="1.6"
      />
      <path
        d="M15.5 15V25M15.5 20L21.5 15M18 18L22.5 25"
        stroke="#FFFFFF"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="25.5" cy="16" r="1.8" fill="#60A5FA" />
    </svg>
  );
}
