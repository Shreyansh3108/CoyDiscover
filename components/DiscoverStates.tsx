"use client";

export function FeedSkeleton() {
  return (
    <div
      className="flex flex-1 flex-col"
      aria-busy="true"
      aria-label="Loading profiles"
    >
      <div className="relative mx-auto flex-1 w-full max-w-[400px] overflow-hidden rounded-3xl bg-zinc-200 animate-pulse">
        <div className="absolute inset-x-0 bottom-0 space-y-2.5 p-5">
          <div className="h-7 w-40 rounded-lg bg-zinc-300" />
          <div className="h-4 w-28 rounded-md bg-zinc-300" />
          <div className="h-4 w-full rounded-md bg-zinc-300" />
          <div className="flex gap-2 pt-1">
            <div className="h-6 w-16 rounded-full bg-zinc-300" />
            <div className="h-6 w-20 rounded-full bg-zinc-300" />
            <div className="h-6 w-14 rounded-full bg-zinc-300" />
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center justify-center gap-8 pt-4 pb-2">
        <div className="h-14 w-14 rounded-full bg-zinc-200 animate-pulse" />
        <div className="h-14 w-14 rounded-full bg-zinc-200 animate-pulse" />
      </div>
    </div>
  );
}

interface EmptyFeedStateProps {
  matchCount: number;
  onViewMatches: () => void;
}

export function EmptyFeedState({
  matchCount,
  onViewMatches,
}: EmptyFeedStateProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-zinc-200/70 text-zinc-500">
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
            d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      </div>

      <h2 className="mt-4 text-lg font-bold text-zinc-900">
        You&apos;re all caught up
      </h2>
      <p className="mt-1.5 max-w-[260px] text-sm text-zinc-500">
        You&apos;ve seen everyone in Discover for now. Check back later for new
        profiles.
      </p>

      {matchCount > 0 && (
        <button
          type="button"
          onClick={onViewMatches}
          className="mt-5 rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2"
        >
          View Matches ({matchCount})
        </button>
      )}
    </div>
  );
}

interface ErrorStateProps {
  onRetry: () => void;
}

export function ErrorState({ onRetry }: ErrorStateProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-rose-100 text-rose-600">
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
            d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
          />
        </svg>
      </div>

      <h2 className="mt-4 text-lg font-bold text-zinc-900">
        Couldn&apos;t load Discover
      </h2>
      <p className="mt-1.5 max-w-[260px] text-sm text-zinc-500">
        Something went wrong while fetching profiles. Check your connection and
        try again.
      </p>

      <button
        type="button"
        onClick={onRetry}
        className="mt-5 rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2"
      >
        Try again
      </button>
    </div>
  );
}