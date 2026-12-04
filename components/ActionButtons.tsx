"use client";

import { useEffect } from "react";
import { useDiscover } from "@/lib/discover-context";

export function ActionButtons() {
  const {
    queue,
    status,
    activeView,
    activeMatch,
    exitingCard,
    commitSwipe,
  } = useDiscover();

  const topCard = queue[0];
  const isDisabled =
    !topCard || exitingCard !== null || activeMatch !== null || status !== "ready";

  useEffect(() => {
    if (activeView !== "swipe" || isDisabled || !topCard) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        commitSwipe(topCard, "pass");
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        commitSwipe(topCard, "like");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeView, isDisabled, topCard, commitSwipe]);

  if (!topCard) {
    return null;
  }

  return (
    <div className="flex shrink-0 items-center justify-center gap-8 pt-4 pb-2">
      <button
        type="button"
        aria-label="Pass"
        disabled={isDisabled}
        onClick={() => commitSwipe(topCard, "pass")}
        className="flex h-14 w-14 items-center justify-center rounded-full border border-zinc-200 bg-white text-rose-500 shadow-md transition-transform hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          className="h-7 w-7"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M6 18L18 6M6 6l12 12"
          />
        </svg>
      </button>

      <button
        type="button"
        aria-label="Like"
        disabled={isDisabled}
        onClick={() => commitSwipe(topCard, "like")}
        className="flex h-14 w-14 items-center justify-center rounded-full border border-zinc-200 bg-white text-emerald-500 shadow-md transition-transform hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50"
      >
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className="h-7 w-7"
          aria-hidden="true"
        >
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
      </button>
    </div>
  );
}