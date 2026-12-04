"use client";

/* eslint-disable @next/next/no-img-element */

import { useEffect, useState } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type PanInfo,
} from "framer-motion";
import type { PublicProfile, SwipeAction } from "@/lib/types";

interface SwipeCardProps {
  profile: PublicProfile;
  isTop: boolean;
  isBlocked: boolean;
  exitDirection: SwipeAction | null;
  onSwipe: (profile: PublicProfile, action: SwipeAction) => void;
  onExitComplete: (profileId: string) => void;
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function SwipeCard({
  profile,
  isTop,
  isBlocked,
  exitDirection,
  onSwipe,
  onExitComplete,
}: SwipeCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const x = useMotionValue(0);
  const cardOpacity = useMotionValue(1);
  const rotate = useTransform(x, [-200, 0, 200], [-12, 0, 12]);
  const likeOpacity = useTransform(x, [25, 115], [0, 1]);
  const nopeOpacity = useTransform(x, [-115, -25], [1, 0]);

  useEffect(() => {
    if (!exitDirection) {
      const resetX = animate(x, 0, {
        type: "spring",
        stiffness: 450,
        damping: 32,
      });
      const resetOpacity = animate(cardOpacity, 1, { duration: 0.15 });
      return () => {
        resetX.stop();
        resetOpacity.stop();
      };
    }

    let cancelled = false;

    if (prefersReducedMotion) {
      const fadeAnim = animate(cardOpacity, 0, {
        duration: 0.18,
        ease: "easeOut",
      });
      void fadeAnim.then(() => {
        if (!cancelled) {
          onExitComplete(profile.id);
        }
      });
      return () => {
        cancelled = true;
        fadeAnim.stop();
      };
    }

    const targetX = exitDirection === "like" ? 520 : -520;
    const flyAnim = animate(x, targetX, {
      duration: 0.25,
      ease: "easeOut",
    });

    void flyAnim.then(() => {
      if (!cancelled) {
        onExitComplete(profile.id);
      }
    });

    return () => {
      cancelled = true;
      flyAnim.stop();
    };
  }, [exitDirection, prefersReducedMotion, profile.id, onExitComplete, x, cardOpacity]);

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (isBlocked || exitDirection) {
      return;
    }

    const passedDistance = Math.abs(info.offset.x) > 100;
    const passedVelocity = Math.abs(info.velocity.x) > 500;

    if (passedDistance || passedVelocity) {
      const direction: SwipeAction = passedDistance
        ? info.offset.x > 0
          ? "like"
          : "pass"
        : info.velocity.x > 0
          ? "like"
          : "pass";
      onSwipe(profile, direction);
      return;
    }

    animate(x, 0, { type: "spring", stiffness: 500, damping: 32 });
  };

  const canDrag = isTop && !isBlocked && !exitDirection;

  return (
    <motion.article
      aria-label={`${profile.name}, ${profile.age}`}
      style={{
        x: isTop ? x : 0,
        rotate: isTop && !prefersReducedMotion ? rotate : 0,
        opacity: isTop ? cardOpacity : 1,
      }}
      initial={
        isTop ? { scale: 0.96, y: 10, opacity: 0.85 } : { scale: 0.94, y: 12 }
      }
      animate={isTop ? { scale: 1, y: 0, opacity: 1 } : { scale: 0.94, y: 12 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      drag={canDrag ? "x" : false}
      dragElastic={0.85}
      onDragEnd={handleDragEnd}
      className={`absolute inset-0 flex select-none flex-col overflow-hidden rounded-3xl bg-zinc-900 shadow-lg ring-1 ring-black/10 touch-pan-y ${
        canDrag ? "cursor-grab active:cursor-grabbing" : "pointer-events-none"
      }`}
    >
      <div className="relative h-full w-full">
        {imgFailed ? (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-rose-500 via-orange-400 to-amber-500">
            <span className="text-6xl font-bold tracking-tight text-white/90">
              {getInitials(profile.name)}
            </span>
          </div>
        ) : (
          <img
            src={profile.photoUrl}
            alt={profile.name}
            draggable={false}
            onError={() => setImgFailed(true)}
            className="h-full w-full select-none object-cover"
          />
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

        {isTop && (
          <>
            <motion.div
              style={{
                opacity:
                  exitDirection === "like"
                    ? 1
                    : exitDirection === "pass"
                      ? 0
                      : likeOpacity,
              }}
              aria-hidden="true"
              className="pointer-events-none absolute top-7 left-6 -rotate-12 rounded-xl border-4 border-emerald-400 bg-emerald-500/20 px-4 py-1 text-2xl font-extrabold tracking-widest text-emerald-300 shadow-sm backdrop-blur-[2px]"
            >
              LIKE
            </motion.div>

            <motion.div
              style={{
                opacity:
                  exitDirection === "pass"
                    ? 1
                    : exitDirection === "like"
                      ? 0
                      : nopeOpacity,
              }}
              aria-hidden="true"
              className="pointer-events-none absolute top-7 right-6 rotate-12 rounded-xl border-4 border-rose-500 bg-rose-500/20 px-4 py-1 text-2xl font-extrabold tracking-widest text-rose-400 shadow-sm backdrop-blur-[2px]"
            >
              NOPE
            </motion.div>
          </>
        )}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 p-5 text-white">
          <div className="flex items-baseline gap-2">
            <h2 className="text-2xl font-bold tracking-tight">
              {profile.name}
            </h2>
            <span className="text-xl font-medium text-white/90">
              {profile.age}
            </span>
          </div>

          <p className="mt-0.5 text-sm font-medium text-white/80">
            {profile.location}
          </p>

          <p className="mt-2 line-clamp-2 text-sm leading-snug text-white/90">
            {profile.bio}
          </p>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {profile.interests.map((interest) => (
              <span
                key={interest}
                className="rounded-full bg-white/15 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm"
              >
                {interest}
              </span>
            ))}
          </div>
        </div>
      </div>
    </motion.article>
  );
}