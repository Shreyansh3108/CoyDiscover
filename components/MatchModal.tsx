"use client";

/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CURRENT_USER } from "@/lib/constants";
import { useDiscover } from "@/lib/discover-context";

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function MatchAvatar({
  src,
  name,
  className,
}: {
  src: string;
  name: string;
  className: string;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`h-24 w-24 overflow-hidden rounded-full border-4 border-white bg-gradient-to-br from-rose-500 to-amber-500 shadow-lg ${className}`}
    >
      {failed ? (
        <div className="flex h-full w-full items-center justify-center text-2xl font-bold text-white">
          {getInitials(name)}
        </div>
      ) : (
        <img
          src={src}
          alt={name}
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      )}
    </div>
  );
}

export function MatchModal() {
  const { activeMatch, dismissMatch, setActiveView } = useDiscover();
  const prefersReducedMotion = useReducedMotion();
  const primaryButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!activeMatch) {
      return;
    }

    primaryButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        dismissMatch();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeMatch, dismissMatch]);

  const handleViewMatches = () => {
    dismissMatch();
    setActiveView("matches");
  };

  return (
    <AnimatePresence>
      {activeMatch && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="match-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="absolute inset-0 z-50 flex items-center justify-center bg-zinc-950/75 p-5 backdrop-blur-sm"
        >
          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.92, y: 16 }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 1, scale: 1, y: 0 }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.94, y: 10 }
            }
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="w-full max-w-[360px] rounded-3xl bg-white p-6 text-center shadow-2xl"
          >
            <p className="text-xs font-bold uppercase tracking-widest text-rose-500">
              Mutual Like
            </p>
            <h2
              id="match-modal-title"
              className="mt-1 text-3xl font-extrabold tracking-tight text-zinc-950"
            >
              It&apos;s a Match!
            </h2>
            <p className="mt-2 text-sm text-zinc-600">
              You and <span className="font-semibold text-zinc-900">{activeMatch.name}</span>{" "}
              liked each other.
            </p>

            <div className="mt-6 flex items-center justify-center">
              <MatchAvatar
                key={CURRENT_USER.photoUrl}
                src={CURRENT_USER.photoUrl}
                name={CURRENT_USER.name}
                className="-mr-4"
              />
              <MatchAvatar
                key={activeMatch.photoUrl}
                src={activeMatch.photoUrl}
                name={activeMatch.name}
                className="-ml-4"
              />
            </div>

            <div className="mt-7 flex flex-col gap-2.5">
              <button
                ref={primaryButtonRef}
                type="button"
                onClick={handleViewMatches}
                className="w-full rounded-full bg-rose-500 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2"
              >
                View Matches
              </button>

              <button
                type="button"
                onClick={dismissMatch}
                className="w-full rounded-full bg-zinc-100 py-3 text-sm font-semibold text-zinc-800 transition-colors hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2"
              >
                Keep Swiping
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}