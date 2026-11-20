import { useId } from "react";

export function ConnectLogo({ className }: { className?: string }) {
  const gradientId = `connect-logo-${useId().replace(/:/g, "")}`;

  return (
    <svg
      width="80"
      height="80"
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="OpenMeet"
    >
      <g transform="translate(40 40) scale(1.2) translate(-32 -33)">
        <path
          d="M51.73 24.82A21 21 0 0 1 26.57 52.28L12 56L11.72 37.43A21 21 0 0 1 39.18 12.27"
          stroke={`url(#${gradientId})`}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="8"
        />
        <circle cx="32" cy="32" r="5.5" fill={`url(#${gradientId})`} />
      </g>
      <defs>
        <linearGradient
          id={gradientId}
          x1="8"
          y1="8"
          x2="56"
          y2="60"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#FF6B6F" />
          <stop offset="0.5" stopColor="#FF474C" />
          <stop offset="1" stopColor="#D92D33" />
        </linearGradient>
      </defs>
    </svg>
  );
}
