"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type {
  MatchItem,
  PublicProfile,
  SwipeAction,
  SwipeResult,
} from "@/lib/types";

export type DiscoverStatus = "loading" | "ready" | "error";
export type DiscoverView = "swipe" | "matches";

export interface ExitingCard {
  id: string;
  direction: SwipeAction;
}

interface DiscoverContextValue {
  queue: PublicProfile[];
  status: DiscoverStatus;
  matches: MatchItem[];
  activeMatch: PublicProfile | null;
  exitingCard: ExitingCard | null;
  activeView: DiscoverView;
  toast: string | null;
  setActiveView: (view: DiscoverView) => void;
  commitSwipe: (profile: PublicProfile, action: SwipeAction) => void;
  completeCardExit: (profileId: string) => void;
  dismissMatch: () => void;
  dismissToast: () => void;
  retry: () => Promise<void>;
}

const DiscoverContext = createContext<DiscoverContextValue | null>(null);

export function DiscoverProvider({ children }: { children: React.ReactNode }) {
  const [queue, setQueue] = useState<PublicProfile[]>([]);
  const [status, setStatus] = useState<DiscoverStatus>("loading");
  const [matches, setMatches] = useState<MatchItem[]>([]);
  const [matchQueue, setMatchQueue] = useState<PublicProfile[]>([]);
  const [exitingCard, setExitingCard] = useState<ExitingCard | null>(null);
  const [activeView, setActiveView] = useState<DiscoverView>("swipe");
  const [toast, setToast] = useState<string | null>(null);

  const handledIdsRef = useRef<Set<string>>(new Set());
  const pendingSwipesRef = useRef<Set<Promise<void>>>(new Set());
  const exitingCardRef = useRef<ExitingCard | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 3500);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const loadData = useCallback(async () => {
    setStatus("loading");
    try {
      if (pendingSwipesRef.current.size > 0) {
        await Promise.allSettled(Array.from(pendingSwipesRef.current));
      }

      const [feedRes, matchesRes] = await Promise.all([
        fetch("/feed", { cache: "no-store" }),
        fetch("/matches", { cache: "no-store" }),
      ]);

      if (!feedRes.ok || !matchesRes.ok) {
        throw new Error("Failed to load discover data");
      }

      const feedData = (await feedRes.json()) as { profiles: PublicProfile[] };
      const matchesData = (await matchesRes.json()) as { matches: MatchItem[] };

      const filteredProfiles = feedData.profiles.filter(
        (profile) => !handledIdsRef.current.has(profile.id)
      );

      setQueue(filteredProfiles);
      setMatches(matchesData.matches);
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function init() {
      try {
        const [feedRes, matchesRes] = await Promise.all([
          fetch("/feed", { cache: "no-store" }),
          fetch("/matches", { cache: "no-store" }),
        ]);

        if (!feedRes.ok || !matchesRes.ok) {
          throw new Error("Failed to load discover data");
        }

        const feedData = (await feedRes.json()) as { profiles: PublicProfile[] };
        const matchesData = (await matchesRes.json()) as {
          matches: MatchItem[];
        };

        if (!active) return;

        const filteredProfiles = feedData.profiles.filter(
          (profile) => !handledIdsRef.current.has(profile.id)
        );

        setQueue(filteredProfiles);
        setMatches(matchesData.matches);
        setStatus("ready");
      } catch {
        if (active) {
          setStatus("error");
        }
      }
    }

    void init();

    return () => {
      active = false;
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const commitSwipe = useCallback(
    (profile: PublicProfile, action: SwipeAction) => {
      if (handledIdsRef.current.has(profile.id)) {
        return;
      }
      if (exitingCardRef.current !== null) {
        return;
      }

      handledIdsRef.current.add(profile.id);
      const nextExiting: ExitingCard = { id: profile.id, direction: action };
      exitingCardRef.current = nextExiting;
      setExitingCard(nextExiting);

      const requestPromise = (async () => {
        try {
          const res = await fetch("/swipe", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            cache: "no-store",
            body: JSON.stringify({ profileId: profile.id, action }),
          });

          if (!res.ok) {
            throw new Error("Swipe request failed");
          }

          const result = (await res.json()) as SwipeResult;
          if (result.matched) {
            const matchedProfile = result.profile;
            setMatchQueue((prev) =>
              prev.some((item) => item.id === matchedProfile.id)
                ? prev
                : [...prev, matchedProfile]
            );
            setMatches((prev) => {
              if (prev.some((item) => item.id === matchedProfile.id)) {
                return prev;
              }
              return [
                {
                  ...matchedProfile,
                  matchedAt: new Date().toISOString(),
                },
                ...prev,
              ];
            });
          }
        } catch {
          handledIdsRef.current.delete(profile.id);
          if (exitingCardRef.current?.id === profile.id) {
            exitingCardRef.current = null;
            setExitingCard(null);
          }
          setQueue((prev) =>
            prev.some((item) => item.id === profile.id)
              ? prev
              : [profile, ...prev]
          );
          showToast("Couldn't save your swipe. Try again.");
        }
      })();

      pendingSwipesRef.current.add(requestPromise);
      void requestPromise.finally(() => {
        pendingSwipesRef.current.delete(requestPromise);
      });
    },
    [showToast]
  );

  const completeCardExit = useCallback((profileId: string) => {
    if (exitingCardRef.current?.id === profileId) {
      exitingCardRef.current = null;
      setExitingCard(null);
    }

    if (handledIdsRef.current.has(profileId)) {
      setQueue((prev) => prev.filter((item) => item.id !== profileId));
    }
  }, []);

  const dismissMatch = useCallback(() => {
    setMatchQueue((prev) => prev.slice(1));
  }, []);

  const activeMatch =
    exitingCard === null && matchQueue.length > 0 ? matchQueue[0] : null;

  const value = useMemo<DiscoverContextValue>(
    () => ({
      queue,
      status,
      matches,
      activeMatch,
      exitingCard,
      activeView,
      toast,
      setActiveView,
      commitSwipe,
      completeCardExit,
      dismissMatch,
      dismissToast,
      retry: loadData,
    }),
    [
      queue,
      status,
      matches,
      activeMatch,
      exitingCard,
      activeView,
      toast,
      commitSwipe,
      completeCardExit,
      dismissMatch,
      dismissToast,
      loadData,
    ]
  );

  return (
    <DiscoverContext.Provider value={value}>
      {children}
    </DiscoverContext.Provider>
  );
}

export function useDiscover(): DiscoverContextValue {
  const ctx = useContext(DiscoverContext);
  if (!ctx) {
    throw new Error("useDiscover must be used within a DiscoverProvider");
  }
  return ctx;
}