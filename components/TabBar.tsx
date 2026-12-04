"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function TabBar() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isDiscover = pathname.startsWith("/discover");

  return (
    <nav
      aria-label="Primary navigation"
      className="shrink-0 border-t border-zinc-200 bg-white pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid h-16 grid-cols-2">
        <Link
          href="/"
          aria-current={isHome ? "page" : undefined}
          className={`flex flex-col items-center justify-center gap-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-zinc-900 ${
            isHome ? "text-zinc-950" : "text-zinc-400 hover:text-zinc-700"
          }`}
        >
          <svg
            viewBox="0 0 24 24"
            fill={isHome ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth={2}
            className="h-5 w-5"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6.5h-5V21H4a1 1 0 0 1-1-1v-9.5z"
            />
          </svg>
          <span>Home</span>
        </Link>

        <Link
          href="/discover"
          aria-current={isDiscover ? "page" : undefined}
          className={`flex flex-col items-center justify-center gap-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-zinc-900 ${
            isDiscover ? "text-rose-600" : "text-zinc-400 hover:text-zinc-700"
          }`}
        >
          <svg
            viewBox="0 0 24 24"
            fill={isDiscover ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth={2}
            className="h-5 w-5"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 21s-6.75-4.35-9-9.15C1.45 8.55 3.4 4.5 7.2 4.5c2.1 0 3.7 1.1 4.8 2.6 1.1-1.5 2.7-2.6 4.8-2.6 3.8 0 5.75 4.05 4.2 7.35C18.75 16.65 12 21 12 21z"
            />
          </svg>
          <span>Discover</span>
        </Link>
      </div>
    </nav>
  );
}