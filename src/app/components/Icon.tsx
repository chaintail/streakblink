import type { ReactNode } from "react";

// StreakBlink icon set — one consistent 24px stroke family.
// stroke="currentColor", round caps/joins, 1.8 default weight.

const PATHS = {
  bolt: <path d="M13 2.5 5 13.5h5.2L9 21.5l8-11h-5.2L13 2.5Z" />,
  ball: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5 15.6 10l-1.4 4.2H9.8L8.4 10 12 7.5Z" />
      <path d="M12 3v4.5M15.6 10l4.2-1.2M8.4 10 4.2 8.8M14.2 14.2l2.6 3.6M9.8 14.2l-2.6 3.6" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  lock: (
    <>
      <rect x="5.5" y="10.5" width="13" height="9.5" rx="2" />
      <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
    </>
  ),
  chart: (
    <>
      <path d="M4 4v16h16" />
      <path d="M8.5 16v-5M12.5 16V8M16.5 16v-3" />
    </>
  ),
  radio: (
    <>
      <circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none" />
      <path d="M8.6 15.4a5 5 0 0 1 0-6.8M15.4 8.6a5 5 0 0 1 0 6.8" />
      <path d="M5.9 18.1a9 9 0 0 1 0-12.2M18.1 5.9a9 9 0 0 1 0 12.2" />
    </>
  ),
  wallet: (
    <>
      <rect x="3.5" y="6.5" width="17" height="12" rx="2.5" />
      <path d="M3.5 10h17M16 14.5h1.5" />
    </>
  ),
  chain: (
    <>
      <path d="M10.2 13.8a4 4 0 0 0 5.6.3l2.4-2.4a4 4 0 1 0-5.6-5.6l-1.2 1.2" />
      <path d="M13.8 10.2a4 4 0 0 0-5.6-.3l-2.4 2.4a4 4 0 1 0 5.6 5.6l1.2-1.2" />
    </>
  ),
  share: (
    <>
      <circle cx="6" cy="12" r="2.5" />
      <circle cx="17" cy="6" r="2.5" />
      <circle cx="17" cy="18" r="2.5" />
      <path d="M8.2 10.8l6.6-3.6M8.2 13.2l6.6 3.6" />
    </>
  ),
  arrowRight: <path d="M4 12h15M13.5 6.5 19 12l-5.5 5.5" />,
  arrowLeft: <path d="M20 12H5M10.5 6.5 5 12l5.5 5.5" />,
  arrowUpRight: <path d="M7 17 17 7M9.5 7H17v7.5" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  cross: <path d="M6 6l12 12M18 6 6 18" />,
  minus: <path d="M6 12h12" />,
  trophy: (
    <>
      <path d="M8 4h8v5a4 4 0 0 1-8 0V4Z" />
      <path d="M8 5.5H4.5a3.5 3.5 0 0 0 3.6 3.5M16 5.5h3.5a3.5 3.5 0 0 1-3.6 3.5" />
      <path d="M12 13v3.5M9 20h6M9.8 16.5h4.4l.8 3.5H9l.8-3.5Z" />
    </>
  ),
  whistle: (
    <>
      <path d="M3 9.5h11l7 3.7a5.2 5.2 0 1 1-9.6 2.4L3 13v-3.5Z" />
      <circle cx="15.6" cy="15.6" r="1.3" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof PATHS;

export default function Icon({
  name,
  size = 24,
  strokeWidth = 1.8,
  className = "",
}: {
  name: IconName;
  size?: number;
  strokeWidth?: number;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {PATHS[name]}
    </svg>
  );
}
