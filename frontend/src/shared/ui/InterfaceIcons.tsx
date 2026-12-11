import type { ReactNode } from 'react';

export type IconName =
  | 'close'
  | 'check'
  | 'chevron-down'
  | 'chevron-right'
  | 'chevron-left'
  | 'chevron-up'
  | 'more'
  | 'plus'
  | 'search'
  | 'filter'
  | 'info'
  | 'alert'
  | 'bell'
  | 'organizations'
  | 'grip'
  | 'logout'
  | 'globe'
  | 'overview'
  | 'projects'
  | 'backlog'
  | 'sprints'
  | 'roadmap'
  | 'tasks'
  | 'metrics'
  | 'flow'
  | 'forecast'
  | 'poker'
  | 'time'
  | 'dashboard'
  | 'data'
  | 'fields'
  | 'automation'
  | 'updates'
  | 'profile'
  | 'sun'
  | 'moon'
  | 'pause'
  | 'live'
  | 'play'
  | 'calendar'
  | 'retrospective'
  | 'trash';

const paths: Record<IconName, ReactNode> = {
  close: <path d="M6 6l12 12M18 6 6 18" />,
  check: <path d="m5 12 5 5 9-10" />,
  'chevron-down': <path d="m6 9 6 6 6-6" />,
  'chevron-right': <path d="m9 6 6 6-6 6" />,
  'chevron-left': <path d="m15 6-6 6 6 6" />,
  'chevron-up': <path d="m6 15 6-6 6 6" />,
  more: (
    <>
      <circle cx="5" cy="12" r="1.2" />
      <circle cx="12" cy="12" r="1.2" />
      <circle cx="19" cy="12" r="1.2" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" />
    </>
  ),
  filter: <path d="M4 5h16l-6 7.5V19l-4 1.5v-8Z" />,
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v6M12 7.5v.01" />
    </>
  ),
  alert: (
    <>
      <path d="M10.3 4.2 2.6 18a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0Z" />
      <path d="M12 9.5v4.5M12 17.5v.01" />
    </>
  ),
  bell: (
    <path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9Zm4 11a2.2 2.2 0 0 0 4 0" />
  ),
  organizations: (
    <path d="M4 21V5l8-2v18M12 8l8 2v11M3 21h18M7.5 8.5h1M7.5 12.5h1M7.5 16.5h1M15.5 13.5h1M15.5 17h1" />
  ),
  grip: (
    <>
      <circle cx="9" cy="6" r="1" />
      <circle cx="15" cy="6" r="1" />
      <circle cx="9" cy="12" r="1" />
      <circle cx="15" cy="12" r="1" />
      <circle cx="9" cy="18" r="1" />
      <circle cx="15" cy="18" r="1" />
    </>
  ),
  logout: <path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10" />,
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z" />
    </>
  ),
  fields: <path d="M4 6h16M4 12h16M4 18h16M8 4v4m7 2v4m-5 2v4" />,
  automation: <path d="M12 2 4 13h7l-1 9 10-12h-7l1-8Z" />,
  pause: <path d="M9 5v14M15 5v14" />,
  live: (
    <>
      <circle cx="12" cy="12" r="2" />
      <path d="M8.5 8.5a5 5 0 0 0 0 7m7-7a5 5 0 0 1 0 7M5.6 5.6a9 9 0 0 0 0 12.8m12.8-12.8a9 9 0 0 1 0 12.8" />
    </>
  ),
  play: <path d="m9 5 11 7-11 7Z" />,
  data: (
    <>
      <path d="M12 3v12m-4-4 4 4 4-4M4 17v4h16v-4" />
    </>
  ),
  dashboard: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="18" height="7" rx="1" />
    </>
  ),
  time: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 6v6l4 2" />
    </>
  ),
  poker: (
    <>
      <rect x="3" y="5" width="11" height="15" rx="2" />
      <path d="M9 5V3h11v15h-6M6 10h5M6 14h5" />
    </>
  ),
  forecast: (
    <>
      <path d="M3 20h18M4 16l5-5 4 2" />
      <path d="m13 13 7-8m-7 8 7-2m-7 2 7 4" strokeDasharray="2 2" />
    </>
  ),
  flow: (
    <>
      <path d="M3 20h18M4 16l5-7 5 4 6-9" />
      <path d="M16 4h4v4" />
    </>
  ),
  overview: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </>
  ),
  projects: (
    <path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
  ),
  backlog: (
    <>
      <path d="M8 5h13M8 12h13M8 19h13" />
      <circle cx="3.5" cy="5" r=".5" />
      <circle cx="3.5" cy="12" r=".5" />
      <circle cx="3.5" cy="19" r=".5" />
    </>
  ),
  sprints: (
    <>
      <path d="M13 2 4 14h7l-1 8 10-13h-7Z" />
    </>
  ),
  roadmap: (
    <>
      <path d="M3 6h12M9 12h12M3 18h14" />
      <circle cx="17" cy="6" r="2" />
      <circle cx="7" cy="12" r="2" />
      <circle cx="19" cy="18" r="2" />
    </>
  ),
  tasks: (
    <>
      <rect x="3" y="4" width="18" height="17" rx="2" />
      <path d="m7 12 3 3 7-7" />
    </>
  ),
  metrics: (
    <>
      <path d="M4 3v17h17M8 16v-4m5 4V7m5 9v-6" />
    </>
  ),
  updates: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  profile: (
    <>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M7 3v4m10-4v4M3 10h18M7 14h2m4 0h2m-8 4h2" />
    </>
  ),
  retrospective: (
    <>
      <path d="M4 10a8 8 0 1 1 1 8M4 4v6h6M12 8v5l3 2" />
    </>
  ),
  trash: (
    <>
      <path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7" />
    </>
  ),
  moon: <path d="M20.5 14.2A9 9 0 0 1 9.8 3.5a9 9 0 1 0 10.7 10.7Z" />,
};

export function InterfaceIcon({
  name,
  size = 18,
}: {
  name: IconName;
  size?: number;
}) {
  return (
    <svg
      className="interface-icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}
