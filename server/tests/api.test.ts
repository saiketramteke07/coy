import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import Database from "better-sqlite3";
import { Router, Request, Response } from "express";
import express from "express";
import cors from "cors";
import { seedProfiles } from "../src/seed";
import { getFeed, recordSwipe, getMatches } from "../src/services/swipe";

// ── helpers ──────────────────────────────────────────────────────────────────

function initSchema(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS profiles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL, age INTEGER NOT NULL,
      photo_url TEXT NOT NULL, bio TEXT NOT NULL,
      location TEXT NOT NULL, interests TEXT NOT NULL,
      has_liked_current_user INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS swipes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      profile_id INTEGER NOT NULL UNIQUE REFERENCES profiles(id),
      action TEXT NOT NULL CHECK(action IN ('like','pass')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS matches (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      profile_id INTEGER NOT NULL UNIQUE REFERENCES profiles(id),
      matched_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

function buildApp(db: Database.Database) {
  const router = Router();

  router.get("/feed", (_req: Request, res: Response) => {
    res.json(getFeed(db));
  });

  router.post("/swipe", (req: Request, res: Response) => {
    const { profileId, action } = req.body ?? {};
    if (
      typeof profileId !== "number" ||
      !Number.isInteger(profileId) ||
      (action !== "like" && action !== "pass")
    ) {
      res.status(400).json({ error: "Invalid payload" });
      return;
    }
    try {
      res.json(recordSwipe(db, profileId, action));
    } catch (err: unknown) {
      const e = err as { status?: number; message?: string };
      res.status(e.status ?? 500).json({ error: e.message });
    }
  });

  router.get("/matches", (_req: Request, res: Response) => {
    res.json(getMatches(db));
  });

  const app = express();
  app.use(cors());
  app.use(express.json());
  app.use(router);
  return app;
}

// ── test suite ────────────────────────────────────────────────────────────────

describe("Coy API", () => {
  let db: Database.Database;
  let app: ReturnType<typeof buildApp>;

  // IDs we'll look up after seeding
  let likedId: number;   // a profile that HAS liked current_user
  let unlikedId: number; // a profile that has NOT liked current_user

  beforeEach(() => {
    db = new Database(":memory:");
    initSchema(db);
    seedProfiles(db);
    app = buildApp(db);

    likedId = (
      db.prepare("SELECT id FROM profiles WHERE has_liked_current_user = 1 LIMIT 1").get() as { id: number }
    ).id;
    unlikedId = (
      db.prepare("SELECT id FROM profiles WHERE has_liked_current_user = 0 LIMIT 1").get() as { id: number }
    ).id;
  });

  // 1. Feed returns 30+ profiles and never leaks has_liked_current_user
  it("GET /feed returns 30+ profiles without leaking has_liked_current_user", async () => {
    const res = await request(app).get("/feed");
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThanOrEqual(30);

    for (const profile of res.body) {
      expect(profile).not.toHaveProperty("has_liked_current_user");
      expect(profile).not.toHaveProperty("hasLikedCurrentUser");
      // Verify only public fields are present
      expect(Object.keys(profile).sort()).toEqual(
        ["age", "bio", "id", "interests", "location", "name", "photoUrl"].sort()
      );
    }
  });

  // 2. Swiping pass removes profile from feed, returns matched: false even if they liked user
  it("POST /swipe pass removes profile from feed and returns matched: false", async () => {
    const swipeRes = await request(app)
      .post("/swipe")
      .send({ profileId: likedId, action: "pass" });

    expect(swipeRes.status).toBe(200);
    expect(swipeRes.body.matched).toBe(false);
    expect(swipeRes.body).not.toHaveProperty("match");

    const feedRes = await request(app).get("/feed");
    const ids = feedRes.body.map((p: { id: number }) => p.id);
    expect(ids).not.toContain(likedId);
  });

  // 3. Swiping like on a profile that liked user returns matched: true and persists in /matches
  it("POST /swipe like on mutual returns matched: true and appears in GET /matches", async () => {
    const swipeRes = await request(app)
      .post("/swipe")
      .send({ profileId: likedId, action: "like" });

    expect(swipeRes.status).toBe(200);
    expect(swipeRes.body.matched).toBe(true);
    expect(swipeRes.body.match).toBeDefined();
    expect(swipeRes.body.match.id).toBe(likedId);
    expect(swipeRes.body.match).not.toHaveProperty("has_liked_current_user");

    const matchesRes = await request(app).get("/matches");
    expect(matchesRes.status).toBe(200);
    const matchIds = matchesRes.body.map((m: { id: number }) => m.id);
    expect(matchIds).toContain(likedId);
  });

  // 4. Swiping like on a profile that did NOT like user returns matched: false, not in /matches
  it("POST /swipe like on non-mutual returns matched: false and does not appear in /matches", async () => {
    const swipeRes = await request(app)
      .post("/swipe")
      .send({ profileId: unlikedId, action: "like" });

    expect(swipeRes.status).toBe(200);
    expect(swipeRes.body.matched).toBe(false);

    const matchesRes = await request(app).get("/matches");
    const matchIds = matchesRes.body.map((m: { id: number }) => m.id);
    expect(matchIds).not.toContain(unlikedId);
  });

  // 5. Duplicate swipe returns 409
  it("POST /swipe duplicate returns 409", async () => {
    await request(app).post("/swipe").send({ profileId: unlikedId, action: "like" });
    const res = await request(app).post("/swipe").send({ profileId: unlikedId, action: "pass" });
    expect(res.status).toBe(409);
  });

  // 6. State persists across separate requests
  it("state persists across requests — swiped profiles stay off feed", async () => {
    const feedBefore = await request(app).get("/feed");
    const firstId: number = feedBefore.body[0].id;

    await request(app).post("/swipe").send({ profileId: firstId, action: "pass" });

    const feedAfter = await request(app).get("/feed");
    const ids = feedAfter.body.map((p: { id: number }) => p.id);
    expect(ids).not.toContain(firstId);
    expect(feedAfter.body.length).toBe(feedBefore.body.length - 1);
  });

  // 7. Invalid payload returns 400
  it("POST /swipe with invalid payload returns 400", async () => {
    const r1 = await request(app).post("/swipe").send({ profileId: "abc", action: "like" });
    expect(r1.status).toBe(400);

    const r2 = await request(app).post("/swipe").send({ profileId: 1, action: "love" });
    expect(r2.status).toBe(400);
  });

  // 8. Non-existent profile returns 404
  it("POST /swipe on non-existent profile returns 404", async () => {
    const res = await request(app).post("/swipe").send({ profileId: 99999, action: "like" });
    expect(res.status).toBe(404);
  });
});
