import type Database from "better-sqlite3";
import type {
  MatchItem,
  PublicProfile,
  SwipeAction,
  SwipeResult,
} from "@/lib/types";

interface ProfileRow {
  id: string;
  name: string;
  age: number;
  photo_url: string;
  bio: string;
  location: string;
  interests: string;
}

interface MatchRow extends ProfileRow {
  matched_at: string;
}

export class NotFoundError extends Error {
  constructor(message = "Profile not found") {
    super(message);
    this.name = "NotFoundError";
  }
}

function toPublicProfile(row: ProfileRow): PublicProfile {
  return {
    id: row.id,
    name: row.name,
    age: row.age,
    photoUrl: row.photo_url,
    bio: row.bio,
    location: row.location,
    interests: JSON.parse(row.interests) as string[],
  };
}

export function getFeed(
  db: Database.Database,
  userId: string,
  limit?: number
): PublicProfile[] {
  const baseQuery = `
    SELECT
      p.id,
      p.name,
      p.age,
      p.photo_url,
      p.bio,
      p.location,
      p.interests
    FROM profiles p
    LEFT JOIN swipes s
      ON s.target_id = p.id
      AND s.user_id = ?
    WHERE s.target_id IS NULL
    ORDER BY p.feed_order ASC
  `;

  const rows =
    limit !== undefined
      ? (db.prepare(`${baseQuery} LIMIT ?`).all(userId, limit) as ProfileRow[])
      : (db.prepare(baseQuery).all(userId) as ProfileRow[]);

  return rows.map(toPublicProfile);
}

export function swipe(
  db: Database.Database,
  userId: string,
  profileId: string,
  action: SwipeAction
): SwipeResult {
  const run = db.transaction((): SwipeResult => {
    const profileRow = db
      .prepare(
        `
        SELECT id, name, age, photo_url, bio, location, interests
        FROM profiles
        WHERE id = ?
      `
      )
      .get(profileId) as ProfileRow | undefined;

    if (!profileRow) {
      throw new NotFoundError("Profile not found");
    }

    const insertSwipeResult = db
      .prepare(
        `
        INSERT OR IGNORE INTO swipes (user_id, target_id, action)
        VALUES (?, ?, ?)
      `
      )
      .run(userId, profileId, action);

    if (insertSwipeResult.changes === 1 && action === "like") {
      const hasIncomingLike = db
        .prepare(
          `
          SELECT 1
          FROM incoming_likes
          WHERE from_profile_id = ?
        `
        )
        .get(profileId);

      if (hasIncomingLike) {
        db.prepare(
          `
          INSERT OR IGNORE INTO matches (user_id, profile_id)
          VALUES (?, ?)
        `
        ).run(userId, profileId);
      }
    }

    const existingMatch = db
      .prepare(
        `
        SELECT 1
        FROM matches
        WHERE user_id = ? AND profile_id = ?
      `
      )
      .get(userId, profileId);

    if (existingMatch) {
      return {
        matched: true,
        profile: toPublicProfile(profileRow),
      };
    }

    return { matched: false };
  });

  return run();
}

export function getMatches(
  db: Database.Database,
  userId: string
): MatchItem[] {
  const rows = db
    .prepare(
      `
      SELECT
        p.id,
        p.name,
        p.age,
        p.photo_url,
        p.bio,
        p.location,
        p.interests,
        m.created_at AS matched_at
      FROM matches m
      INNER JOIN profiles p ON p.id = m.profile_id
      WHERE m.user_id = ?
      ORDER BY m.created_at DESC, m.rowid DESC
    `
    )
    .all(userId) as MatchRow[];

  return rows.map((row) => ({
    ...toPublicProfile(row),
    matchedAt: row.matched_at,
  }));
}