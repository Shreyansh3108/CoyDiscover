"use client";

/* eslint-disable @next/next/no-img-element */

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useDiscover } from "@/lib/discover-context";
import type { MatchItem } from "@/lib/types";

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function formatMatchedTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return "Matched recently";
  }
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function PortraitPhoto({
  src,
  name,
  initialsClassName,
}: {
  src: string;
  name: string;
  initialsClassName: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-rose-500 via-orange-400 to-amber-500">
        <span className={initialsClassName}>{getInitials(name)}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      onError={() => setFailed(true)}
      className="h-full w-full object-cover"
    />
  );
}

export function MatchesView() {
  const { matches, setActiveView } = useDiscover();
  const [selectedMatch, setSelectedMatch] = useState<MatchItem | null>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!selectedMatch) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setSelectedMatch(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedMatch]);

  if (matches.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-rose-50 text-rose-500">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            className="h-8 w-8"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 21s-6.75-4.35-9-9.15C1.45 8.55 3.4 4.5 7.2 4.5c2.1 0 3.7 1.1 4.8 2.6 1.1-1.5 2.7-2.6 4.8-2.6 3.8 0 5.75 4.05 4.2 7.35C18.75 16.65 12 21 12 21z"
            />
          </svg>
        </div>

        <h2 className="mt-4 text-lg font-bold text-zinc-900">No matches yet</h2>
        <p className="mt-1.5 max-w-[260px] text-sm text-zinc-500">
          Like profiles in Swipe to start matching. Mutual likes will show up
          here.
        </p>

        <button
          type="button"
          onClick={() => setActiveView("swipe")}
          className="mt-5 rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2"
        >
          Back to Swiping
        </button>
      </div>
    );
  }

  return (
    <div className="relative flex flex-1 flex-col overflow-hidden">
      <div className="flex-1 overflow-y-auto pb-4">
        <div className="grid grid-cols-2 gap-3">
          {matches.map((match) => (
            <button
              key={match.id}
              type="button"
              onClick={() => setSelectedMatch(match)}
              aria-label={`View match ${match.name}, ${match.age}`}
              className="group relative aspect-[3/4] w-full overflow-hidden rounded-2xl bg-zinc-900 text-left shadow-sm ring-1 ring-black/10 transition-transform active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2"
            >
              <PortraitPhoto
                key={match.photoUrl}
                src={match.photoUrl}
                name={match.name}
                initialsClassName="text-3xl font-bold text-white/90"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3 text-white">
                <div className="flex items-baseline gap-1.5">
                  <span className="truncate text-base font-bold leading-tight">
                    {match.name}
                  </span>
                  <span className="text-sm font-medium text-white/85">
                    {match.age}
                  </span>
                </div>
                <p className="truncate text-xs text-white/80">
                  {match.location}
                </p>
                <p className="mt-1 text-[11px] text-white/65">
                  {formatMatchedTime(match.matchedAt)}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {selectedMatch && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="match-detail-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setSelectedMatch(null)}
            className="fixed inset-0 z-50 flex items-end justify-center bg-zinc-950/65 backdrop-blur-xs sm:items-center sm:p-4"
          >
            <motion.div
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 24 }
              }
              animate={
                prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }
              }
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 20 }
              }
              transition={{ duration: 0.2, ease: "easeOut" }}
              onClick={(event) => event.stopPropagation()}
              className="flex max-h-[85dvh] w-full max-w-[400px] flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
            >
              <div className="relative h-64 w-full shrink-0 overflow-hidden bg-zinc-900">
                <PortraitPhoto
                  key={selectedMatch.photoUrl}
                  src={selectedMatch.photoUrl}
                  name={selectedMatch.name}
                  initialsClassName="text-5xl font-bold text-white/90"
                />
                <button
                  type="button"
                  onClick={() => setSelectedMatch(null)}
                  aria-label="Close profile details"
                  className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-xs transition-colors hover:bg-black/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.5}
                    className="h-5 w-5"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto p-5">f
                <div className="flex items-baseline justify-between gap-2">
                  <div className="flex items-baseline gap-2">
                    <h3
                      id="match-detail-title"
                      className="text-2xl font-bold text-zinc-950"
                    >
                      {selectedMatch.name}
                    </h3>
                    <span className="text-xl font-medium text-zinc-600">
                      {selectedMatch.age}
                    </span>
                  </div>
                  <span className="text-xs font-medium text-zinc-400">
                    {formatMatchedTime(selectedMatch.matchedAt)}
                  </span>
                </div>

                <p className="mt-0.5 text-sm font-medium text-zinc-500">
                  {selectedMatch.location}
                </p>

                <p className="mt-3 text-sm leading-relaxed text-zinc-700">
                  {selectedMatch.bio}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {selectedMatch.interests.map((interest) => (
                    <span
                      key={interest}
                      className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-700"
                    >
                      {interest}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}