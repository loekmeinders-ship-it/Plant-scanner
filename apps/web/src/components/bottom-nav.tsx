"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { SVGProps } from "react";

interface NavItem {
  href: string;
  label: string;
  icon: (props: SVGProps<SVGSVGElement>) => React.ReactElement;
}

function HomeIcon(props: SVGProps<SVGSVGElement>): React.ReactElement {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} {...props}>
      <path d="M3 11.5 12 4l9 7.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5 10v9a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1v-9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function DiagnoseIcon(props: SVGProps<SVGSVGElement>): React.ReactElement {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} {...props}>
      <path d="M9 3v6a3 3 0 0 0 6 0V3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9 9H6a2 2 0 0 0-2 2v3a5 5 0 0 0 5 5 5 5 0 0 0 5-5v-3a2 2 0 0 0-2-2h-3" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="18" cy="8" r="2.5" />
      <path d="M18 5.5V4M18 12v-1.5M19.7 9.7 21 11M15 9.7l-1.3 1.3" strokeLinecap="round" />
    </svg>
  );
}

function ScanIcon(props: SVGProps<SVGSVGElement>): React.ReactElement {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} {...props}>
      <path d="M4 8V6a2 2 0 0 1 2-2h2M4 16v2a2 2 0 0 0 2 2h2M20 8V6a2 2 0 0 0-2-2h-2M20 16v2a2 2 0 0 1-2 2h-2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="12" cy="12" r="3.5" />
    </svg>
  );
}

function GardenIcon(props: SVGProps<SVGSVGElement>): React.ReactElement {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} {...props}>
      <path
        d="M12 21c0-6-4-8-8-9 1 5 3 8 8 9Zm0 0c0-7 4-10 8-12-1 6-3 10-8 12Z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MoreIcon(props: SVGProps<SVGSVGElement>): React.ReactElement {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 8v4l2.5 2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Home", icon: HomeIcon },
  { href: "/diagnose", label: "Diagnose", icon: DiagnoseIcon },
  { href: "/scan", label: "Scan", icon: ScanIcon },
  { href: "/mijn-tuin", label: "Mijn Tuin", icon: GardenIcon },
  { href: "/instellingen", label: "Meer", icon: MoreIcon },
];

export function BottomNav(): React.ReactElement {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Hoofdnavigatie"
      className="fixed inset-x-0 bottom-0 z-10 border-t border-gray-200 bg-white pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="mx-auto flex max-w-2xl items-end justify-between px-2">
        {NAV_ITEMS.map((item) => {
          const isActive =
            item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          const Icon = item.icon;

          if (item.href === "/scan") {
            return (
              <li key={item.href} className="flex-1">
                <Link
                  href={item.href}
                  aria-label={item.label}
                  aria-current={isActive ? "page" : undefined}
                  className="flex flex-col items-center gap-1 py-2"
                >
                  <span className="-mt-6 flex h-14 w-14 items-center justify-center rounded-full bg-primary-600 text-white shadow-md transition-colors hover:bg-primary-700">
                    <Icon className="h-7 w-7" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-medium text-primary-700">
                    {item.label}
                  </span>
                </Link>
              </li>
            );
          }

          return (
            <li key={item.href} className="flex-1">
              <Link
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`flex flex-col items-center gap-1 py-3 text-xs font-medium ${
                  isActive ? "text-primary-700" : "text-gray-500"
                }`}
              >
                <Icon className="h-6 w-6" aria-hidden="true" />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
