"use client";

import { useEffect } from "react";
import { SwipeCard } from "@/components/SwipeCard";
import { useDiscover } from "@/lib/discover-context";

export function CardStack() {
  const {
    queue,
    exitingCard,
    activeMatch,
    commitSwipe,
    completeCardExit,
  } = useDiscover();

  const topCard = queue[0];
  const nextCard = queue[1];
  const preloadUrl1 = queue[1]?.photoUrl;
  const preloadUrl2 = queue[2]?.photoUrl;

  useEffect(() => {
    const urls = [preloadUrl1, preloadUrl2].filter(
      (url): url is string => Boolean(url)
    );
    for (const url of urls) {
      const img = new window.Image();
      img.src = url;
    }
  }, [preloadUrl1, preloadUrl2]);

  if (!topCard) {
    return null;
  }

  const isBlocked = activeMatch !== null;

  return (
    <div className="relative mx-auto h-full w-full max-w-[400px]">
      {nextCard && (
        <SwipeCard
          key={nextCard.id}
          profile={nextCard}
          isTop={false}
          isBlocked={true}
          exitDirection={null}
          onSwipe={commitSwipe}
          onExitComplete={completeCardExit}
        />
      )}

      <SwipeCard
        key={topCard.id}
        profile={topCard}
        isTop={true}
        isBlocked={isBlocked}
        exitDirection={
          exitingCard?.id === topCard.id ? exitingCard.direction : null
        }
        onSwipe={commitSwipe}
        onExitComplete={completeCardExit}
      />
    </div>
  );
}