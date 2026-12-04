import fs from "fs";
import os from "os";
import path from "path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { GET as getFeedRoute } from "@/app/api/feed/route";
import { GET as getMatchesRoute } from "@/app/api/matches/route";
import { POST as postSwipeRoute } from "@/app/api/swipe/route";
import { closeDb, getDb } from "@/lib/db";

describe("Discover API routes", () => {
  let tempDir: string;
  let originalDbPath: string | undefined;

  beforeEach(() => {
    originalDbPath = process.env.DATABASE_PATH;
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "coy-api-"));
    process.env.DATABASE_PATH = path.join(tempDir, "test.db");
    closeDb();
  });

  afterEach(() => {
    closeDb();
    if (originalDbPath === undefined) {
      delete process.env.DATABASE_PATH;
    } else {
      process.env.DATABASE_PATH = originalDbPath;
    }
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  it("14. returns 400 on bad JSON/missing field/bad action, 404 on unknown id, and sets Cache-Control: no-store", async () => {
    const badJsonRes = await postSwipeRoute(
      new Request("http://localhost:3000/api/swipe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{bad json",
      })
    );
    expect(badJsonRes.status).toBe(400);
    expect(badJsonRes.headers.get("cache-control")).toBe("no-store");

    const missingFieldRes = await postSwipeRoute(
      new Request("http://localhost:3000/api/swipe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profileId: "p_001" }),
      })
    );
    expect(missingFieldRes.status).toBe(400);
    expect(missingFieldRes.headers.get("cache-control")).toBe("no-store");

    const badActionRes = await postSwipeRoute(
      new Request("http://localhost:3000/api/swipe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profileId: "p_001", action: "superlike" }),
      })
    );
    expect(badActionRes.status).toBe(400);
    expect(badActionRes.headers.get("cache-control")).toBe("no-store");

    const unknownIdRes = await postSwipeRoute(
      new Request("http://localhost:3000/api/swipe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profileId: "p_unknown", action: "like" }),
      })
    );
    expect(unknownIdRes.status).toBe(404);
    expect(unknownIdRes.headers.get("cache-control")).toBe("no-store");
  });

  it("15. runs full feed -> swipe liker -> matched -> matches flow with Cache-Control: no-store", async () => {
    const feedRes = await getFeedRoute(
      new Request("http://localhost:3000/api/feed")
    );
    expect(feedRes.status).toBe(200);
    expect(feedRes.headers.get("cache-control")).toBe("no-store");

    const feedBody = (await feedRes.json()) as {
      profiles: { id: string }[];
    };
    expect(feedBody.profiles).toHaveLength(40);

    const db = getDb();
    const likerRow = db
      .prepare("SELECT from_profile_id FROM incoming_likes LIMIT 1")
      .get() as { from_profile_id: string };

    const swipeRes = await postSwipeRoute(
      new Request("http://localhost:3000/api/swipe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profileId: likerRow.from_profile_id,
          action: "like",
        }),
      })
    );
    expect(swipeRes.status).toBe(200);
    expect(swipeRes.headers.get("cache-control")).toBe("no-store");

    const swipeBody = (await swipeRes.json()) as {
      matched: boolean;
      profile?: { id: string };
    };
    expect(swipeBody.matched).toBe(true);
    expect(swipeBody.profile?.id).toBe(likerRow.from_profile_id);

    const matchesRes = await getMatchesRoute();
    expect(matchesRes.status).toBe(200);
    expect(matchesRes.headers.get("cache-control")).toBe("no-store");

    const matchesBody = (await matchesRes.json()) as {
      matches: { id: string; matchedAt: string }[];
    };
    expect(matchesBody.matches).toHaveLength(1);
    expect(matchesBody.matches[0].id).toBe(likerRow.from_profile_id);
    expect(matchesBody.matches[0].matchedAt).toBeTruthy();

    const feedAfterRes = await getFeedRoute(
      new Request("http://localhost:3000/api/feed")
    );
    const feedAfterBody = (await feedAfterRes.json()) as {
      profiles: { id: string }[];
    };
    expect(feedAfterBody.profiles).toHaveLength(39);
    expect(
      feedAfterBody.profiles.some((p) => p.id === likerRow.from_profile_id)
    ).toBe(false);
  });
});