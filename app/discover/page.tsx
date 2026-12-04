"use client";

import { ActionButtons } from "@/components/ActionButtons";
import { CardStack } from "@/components/CardStack";
import {
  EmptyFeedState,
  ErrorState,
  FeedSkeleton,
} from "@/components/DiscoverStates";
import { MatchesView } from "@/components/MatchesView";
import { MatchModal } from "@/components/MatchModal";
import { Toast } from "@/components/Toast";
import { useDiscover } from "@/lib/discover-context";

export default function DiscoverPage() {
  const {
    queue,
    status,
    matches,
    activeView,
    toast,
    setActiveView,
    dismissToast,
    retry,
  } = useDiscover();

  return (
    <main className="relative flex h-full flex-col bg-zinc-50">
      <Toast message={toast} onDismiss={dismissToast} />
      <MatchModal />

      <header className="shrink-0 px-4 pt-4 pb-2">
        <div
          role="tablist"
          aria-label="Discover views"
          className="grid grid-cols-2 rounded-full bg-zinc-200/80 p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeView === "swipe"}
            onClick={() => setActiveView("swipe")}
            className={`rounded-full py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 ${
              activeView === "swipe"
                ? "bg-white text-zinc-950 shadow-sm"
                : "text-zinc-600 hover:text-zinc-900"
            }`}
          >
            Swipe
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeView === "matches"}
            onClick={() => setActiveView("matches")}
            className={`flex items-center justify-center gap-1.5 rounded-full py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 ${
              activeView === "matches"
                ? "bg-white text-zinc-950 shadow-sm"
                : "text-zinc-600 hover:text-zinc-900"
            }`}
          >
            <span>Matches</span>
            <span
              className={`inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-xs font-bold ${
                activeView === "matches"
                  ? "bg-rose-100 text-rose-600"
                  : "bg-zinc-300/80 text-zinc-700"
              }`}
            >
              {matches.length}
            </span>
          </button>
        </div>
      </header>

      <div className="relative flex flex-1 flex-col overflow-hidden px-4 pt-2 pb-4">
        {status === "loading" && <FeedSkeleton />}

        {status === "error" && <ErrorState onRetry={() => void retry()} />}

        {status === "ready" && activeView === "swipe" && (
          <>
            {queue.length > 0 ? (
              <>
                <div className="relative flex-1">
                  <CardStack />
                </div>
                <ActionButtons />
              </>
            ) : (
              <EmptyFeedState
                matchCount={matches.length}
                onViewMatches={() => setActiveView("matches")}
              />
            )}
          </>
        )}

        {status === "ready" && activeView === "matches" && <MatchesView />}
      </div>
    </main>
  );
}