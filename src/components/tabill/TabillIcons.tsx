import React from 'react';
import type { TabillModuleDef } from '@/data/tabill-modules';

export function TabillWordmark({ size = 28 }: { size?: number }) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="tabillGold" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFB800" />
            <stop offset="100%" stopColor="#EA4D00" />
          </linearGradient>
        </defs>
        <rect width="36" height="36" rx="9" fill="url(#tabillGold)" />
        {/* Chef toque silhouette */}
        <path
          d="M12 16.5c-1.5 0-2.6-1.1-2.6-2.5 0-1.3 1-2.4 2.2-2.5.4-1.7 1.9-3 3.8-3 1.1 0 2.1.5 2.6 1.2.6-.7 1.5-1.2 2.6-1.2 1.9 0 3.4 1.3 3.8 3 1.2.1 2.2 1.2 2.2 2.5 0 1.4-1.1 2.5-2.6 2.5H12Z"
          fill="#FFFFFF"
        />
        <rect x="11.5" y="18" width="13" height="2.4" rx="1.2" fill="#FFFFFF" />
        <path d="M18 20.5v7.5M14.2 27.5h7.6" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    </span>
  );
}

export function TabillModuleIcon({
  name,
  size = 16,
}: {
  name: TabillModuleDef['icon'];
  size?: number;
}) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  };

  switch (name) {
    case 'dashboard':
      return (
        <svg {...common}>
          <rect x="3" y="3" width="8" height="8" rx="1.5" />
          <rect x="13" y="3" width="8" height="8" rx="1.5" />
          <rect x="3" y="13" width="8" height="8" rx="1.5" />
          <rect x="13" y="13" width="8" height="8" rx="1.5" />
        </svg>
      );
    case 'pos':
      return (
        <svg {...common}>
          <circle cx="9" cy="20" r="1.4" />
          <circle cx="17" cy="20" r="1.4" />
          <path d="M3 4h2l2.4 11h10.8l2-7.5H6.5" />
        </svg>
      );
    case 'tables':
      return (
        <svg {...common}>
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <path d="M3 10h18M3 15h18M10 4v16" />
        </svg>
      );
    case 'orders':
    case 'kot':
      return (
        <svg {...common}>
          <rect x="5" y="4" width="14" height="17" rx="2" />
          <path d="M9 3h6v3H9zM9 10h6M9 14h4" />
        </svg>
      );
    case 'menu':
      return (
        <svg {...common}>
          <path d="M6 3v8M9 3v8M6 7h3M7.5 11v10M16 3v18M16 3c2.2 0 3 2.2 3 5.5S18 13 16 13" />
        </svg>
      );
    case 'inventory':
      return (
        <svg {...common}>
          <path d="M12 3 4 7.5v9L12 21l8-4.5v-9L12 3z" />
          <path d="M12 12l8-4.5M12 12v9M12 12L4 7.5" />
        </svg>
      );
    case 'recipes':
      return (
        <svg {...common}>
          <path d="M4 4l16 16M14.5 6.5l3 3M5 19l4.5-4.5M15 4l5 5-6 6-5-5 6-6z" />
        </svg>
      );
    case 'wastage':
      return (
        <svg {...common}>
          <path d="M4 7h16M9 4h6M7 7l1 13h8l1-13M10 11v5M14 11v5" />
        </svg>
      );
    case 'expenses':
      return (
        <svg {...common}>
          <path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3z" />
          <path d="M9 8h6M9 11h6M10 8c2 0 3 1 3 2.5S12 13 10 13l4 3" />
        </svg>
      );
    case 'reservations':
      return (
        <svg {...common}>
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M8 3v4M16 3v4M3 10h18M12 13v3l2 1.5" />
        </svg>
      );
    case 'customers':
      return (
        <svg {...common}>
          <circle cx="12" cy="9" r="3.2" />
          <path d="M6.5 19c1.2-2.6 3.3-4 5.5-4s4.3 1.4 5.5 4" />
          <circle cx="12" cy="12" r="9.5" />
        </svg>
      );
    case 'reports':
      return (
        <svg {...common}>
          <path d="M4 20h16M7 20V11M12 20V6M17 20v-7" />
        </svg>
      );
    case 'staff':
      return (
        <svg {...common}>
          <circle cx="9" cy="8.5" r="2.8" />
          <path d="M4 19c.6-2.7 2.6-4.2 5-4.2s4.4 1.5 5 4.2" />
          <circle cx="16.5" cy="9.5" r="2" />
          <path d="M16.5 14.5c2 0 3.5 1.3 4 3.5" />
        </svg>
      );
    case 'modules':
      return (
        <svg {...common}>
          <rect x="3" y="7" width="18" height="10" rx="5" />
          <circle cx="9" cy="12" r="2.5" />
        </svg>
      );
    case 'settings':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="3" />
          <path d="M12 3v2.5M12 18.5V21M4.9 6.9l1.8 1.8M17.3 15.3l1.8 1.8M3 12h2.5M18.5 12H21M6.7 15.3l-1.8 1.8M19.1 6.9l-1.8 1.8" />
        </svg>
      );
  }
}
