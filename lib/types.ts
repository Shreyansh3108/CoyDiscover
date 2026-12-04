export interface PublicProfile {
  id: string;
  name: string;
  age: number;
  photoUrl: string;
  bio: string;
  location: string;
  interests: string[];
}

export interface MatchItem extends PublicProfile {
  matchedAt: string;
}

export type SwipeAction = "like" | "pass";

export type SwipeResult =
  | { matched: false }
  | { matched: true; profile: PublicProfile };