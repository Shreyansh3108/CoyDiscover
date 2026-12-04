import fs from "fs";
import os from "os";
import path from "path";
import type Database from "better-sqlite3";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createDb } from "@/lib/db";
import { seedIfEmpty } from "@/lib/seed";
import {
  getFeed,
  getMatches,
  NotFoundError,
  swipe,
} from "@/lib/services/discoverService";

const USER_ID = "me";
const PUBLIC_PROFILE_KEYS = [
  "age",
  "bio",
  "id",
  "interests",
  "location",
  "name",
  "photoUrl",
];

function getLikerIds(db: Database.Database): string[] {
  const rows = db
    .prepare("SELECT from_profile_id FROM incoming_likes")
    .all() as { from_profile_id: string }[];
  return rows.map((row) => row.from_profile_id);
}

function getNonLikerIds(db: Database.Database): string[] {
  const rows = db
    .prepare(
      `
      SELECT p.id
      FROM profiles p
      LEFT JOIN incoming_likes il ON il.from_profile_id = p.id
      WHERE il.from_profile_id IS NULL
      ORDER BY p.feed_order ASC
    `
    )
    .all() as { id: string }[];
  return rows.map((row) => row.id);
}

describe("discoverService", () => {
  let db: Database.Database;

  beforeEach(() => {
    db = createDb(":memory:");
    seedIfEmpty(db);
  });

  afterEach(() => {
    db.close();
  });

  it("1. returns matched: true with profile and creates a match row when liking a seeded liker", () => {
    const [likerId] = getLikerIds(db);
    const result = swipe(db, USER_ID, likerId, "like");

    expect(result.matched).toBe(true);
    if (result.matched) {
      expect(result.profile.id).toBe(likerId);
      expect(Object.keys(result.profile).sort()).toEqual(PUBLIC_PROFILE_KEYS);
    }

    const matchRow = db
      .prepare("SELECT * FROM matches WHERE user_id = ? AND profile_id = ?")
      .get(USER_ID, likerId);
    expect(matchRow).toBeDefined();
  });

  it("2. returns { matched: false } with no profile key when liking a non-liker", () => {
    const [nonLikerId] = getNonLikerIds(db);
    const result = swipe(db, USER_ID, nonLikerId, "like");

    expect(result).toEqual({ matched: false });
    expect("profile" in result).toBe(false);
  });

  it("3. creates no match when passing on a seeded liker", () => {
    const [likerId] = getLikerIds(db);
    const result = swipe(db, USER_ID, likerId, "pass");

    expect(result).toEqual({ matched: false });
    expect(getMatches(db, USER_ID)).toHaveLength(0);
  });

  it("4. keeps one swipe row and returns the same result on a duplicate like", () => {
    const [likerId] = getLikerIds(db);
    const first = swipe(db, USER_ID, likerId, "like");
    const second = swipe(db, USER_ID, likerId, "like");

    expect(second).toEqual(first);

    const swipeCount = db
      .prepare(
        "SELECT COUNT(*) AS count FROM swipes WHERE user_id = ? AND target_id = ?"
      )
      .get(USER_ID, likerId) as { count: number };
    expect(swipeCount.count).toBe(1);
  });

  it("5. creates no match when passing first and then liking a liker (first swipe wins)", () => {
    const [likerId] = getLikerIds(db);
    const passResult = swipe(db, USER_ID, likerId, "pass");
    const likeResult = swipe(db, USER_ID, likerId, "like");

    expect(passResult).toEqual({ matched: false });
    expect(likeResult).toEqual({ matched: false });
    expect(getMatches(db, USER_ID)).toHaveLength(0);
  });

  it("6. throws NotFoundError for an unknown profile id", () => {
    expect(() => swipe(db, USER_ID, "p_does_not_exist", "like")).toThrow(
      NotFoundError
    );
  });

  it("7. returns all 40 profiles initially, excludes swiped profiles, and empties after all are swiped", () => {
    const initialFeed = getFeed(db, USER_ID);
    expect(initialFeed).toHaveLength(40);

    const firstId = initialFeed[0].id;
    swipe(db, USER_ID, firstId, "pass");

    const afterOne = getFeed(db, USER_ID);
    expect(afterOne).toHaveLength(39);
    expect(afterOne.some((p) => p.id === firstId)).toBe(false);

    for (const profile of afterOne) {
      swipe(db, USER_ID, profile.id, "pass");
    }

    expect(getFeed(db, USER_ID)).toHaveLength(0);
  });

  it("8. exposes only whitelisted keys on feed items and contains no liker hints", () => {
    const feed = getFeed(db, USER_ID);
    const serialized = JSON.stringify(feed);

    for (const profile of feed) {
      expect(Object.keys(profile).sort()).toEqual(PUBLIC_PROFILE_KEYS);
    }

    for (const forbidden of ["likedYou", "likesMe", "liked", "incoming"]) {
      expect(serialized).not.toContain(forbidden);
    }
  });

  it("9. returns only mutual matches ordered newest first", () => {
    const [likerA, likerB, likerC] = getLikerIds(db);
    const [nonLiker] = getNonLikerIds(db);

    swipe(db, USER_ID, likerA, "like");
    swipe(db, USER_ID, nonLiker, "like");
    swipe(db, USER_ID, likerB, "pass");
    swipe(db, USER_ID, likerC, "like");

    const matches = getMatches(db, USER_ID);
    expect(matches.map((m) => m.id)).toEqual([likerC, likerA]);
    for (const match of matches) {
      expect(match.matchedAt).toBeTruthy();
    }
  });

  it("10. persists swipes and matches after closing and reopening a file-backed DB", () => {
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "coy-persist-"));
    const dbPath = path.join(tempDir, "test.db");

    try {
      const fileDb1 = createDb(dbPath);
      seedIfEmpty(fileDb1);
      const [likerId] = getLikerIds(fileDb1);
      const [nonLikerId] = getNonLikerIds(fileDb1);

      swipe(fileDb1, USER_ID, likerId, "like");
      swipe(fileDb1, USER_ID, nonLikerId, "pass");
      fileDb1.close();

      const fileDb2 = createDb(dbPath);
      try {
        const feed = getFeed(fileDb2, USER_ID);
        const matches = getMatches(fileDb2, USER_ID);

        expect(feed).toHaveLength(38);
        expect(feed.some((p) => p.id === likerId || p.id === nonLikerId)).toBe(
          false
        );
        expect(matches.map((m) => m.id)).toEqual([likerId]);
      } finally {
        fileDb2.close();
      }
    } finally {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });

  it("11. enforces seed invariants and idempotency", () => {
    const feed = getFeed(db, USER_ID);
    const likerIds = getLikerIds(db);

    expect(feed.length).toBeGreaterThanOrEqual(30);
    expect(feed).toHaveLength(40);
    expect(likerIds.length).toBeGreaterThanOrEqual(10);
    expect(likerIds.length).toBeLessThanOrEqual(15);

    const uniqueIds = new Set<string>();
    for (const profile of feed) {
      uniqueIds.add(profile.id);
      expect(profile.name.trim().length).toBeGreaterThan(0);
      expect(profile.age).toBeGreaterThanOrEqual(18);
      expect(profile.age).toBeLessThanOrEqual(28);
      expect(profile.photoUrl.trim().length).toBeGreaterThan(0);
      expect(profile.bio.trim().length).toBeGreaterThan(0);
      expect(profile.location.trim().length).toBeGreaterThan(0);
      expect(profile.interests.length).toBeGreaterThanOrEqual(3);
    }
    expect(uniqueIds.size).toBe(40);

    seedIfEmpty(db);
    expect(getFeed(db, USER_ID)).toHaveLength(40);
  });

  it("12. places between 1 and 5 likers in the first 10 feed positions", () => {
    const firstTen = getFeed(db, USER_ID, 10);
    const likerSet = new Set(getLikerIds(db));
    const likersInFirstTen = firstTen.filter((p) => likerSet.has(p.id)).length;

    expect(likersInFirstTen).toBeGreaterThanOrEqual(1);
    expect(likersInFirstTen).toBeLessThanOrEqual(5);
  });

  it("13. returns identical response keys for a pass and a like on a non-liker", () => {
    const [nonLikerA, nonLikerB] = getNonLikerIds(db);
    const passResult = swipe(db, USER_ID, nonLikerA, "pass");
    const likeResult = swipe(db, USER_ID, nonLikerB, "like");

    expect(Object.keys(passResult).sort()).toEqual(
      Object.keys(likeResult).sort()
    );
    expect(passResult).toEqual(likeResult);
  });
});