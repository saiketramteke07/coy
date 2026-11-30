"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const supertest_1 = __importDefault(require("supertest"));
const better_sqlite3_1 = __importDefault(require("better-sqlite3"));
const express_1 = require("express");
const express_2 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const seed_1 = require("../src/seed");
const swipe_1 = require("../src/services/swipe");
// ── helpers ──────────────────────────────────────────────────────────────────
function initSchema(db) {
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
function buildApp(db) {
    const router = (0, express_1.Router)();
    router.get("/feed", (_req, res) => {
        res.json((0, swipe_1.getFeed)(db));
    });
    router.post("/swipe", (req, res) => {
        const { profileId, action } = req.body ?? {};
        if (typeof profileId !== "number" ||
            !Number.isInteger(profileId) ||
            (action !== "like" && action !== "pass")) {
            res.status(400).json({ error: "Invalid payload" });
            return;
        }
        try {
            res.json((0, swipe_1.recordSwipe)(db, profileId, action));
        }
        catch (err) {
            const e = err;
            res.status(e.status ?? 500).json({ error: e.message });
        }
    });
    router.get("/matches", (_req, res) => {
        res.json((0, swipe_1.getMatches)(db));
    });
    const app = (0, express_2.default)();
    app.use((0, cors_1.default)());
    app.use(express_2.default.json());
    app.use(router);
    return app;
}
// ── test suite ────────────────────────────────────────────────────────────────
(0, vitest_1.describe)("Coy API", () => {
    let db;
    let app;
    // IDs we'll look up after seeding
    let likedId; // a profile that HAS liked current_user
    let unlikedId; // a profile that has NOT liked current_user
    (0, vitest_1.beforeEach)(() => {
        db = new better_sqlite3_1.default(":memory:");
        initSchema(db);
        (0, seed_1.seedProfiles)(db);
        app = buildApp(db);
        likedId = db.prepare("SELECT id FROM profiles WHERE has_liked_current_user = 1 LIMIT 1").get().id;
        unlikedId = db.prepare("SELECT id FROM profiles WHERE has_liked_current_user = 0 LIMIT 1").get().id;
    });
    // 1. Feed returns 30+ profiles and never leaks has_liked_current_user
    (0, vitest_1.it)("GET /feed returns 30+ profiles without leaking has_liked_current_user", async () => {
        const res = await (0, supertest_1.default)(app).get("/feed");
        (0, vitest_1.expect)(res.status).toBe(200);
        (0, vitest_1.expect)(Array.isArray(res.body)).toBe(true);
        (0, vitest_1.expect)(res.body.length).toBeGreaterThanOrEqual(30);
        for (const profile of res.body) {
            (0, vitest_1.expect)(profile).not.toHaveProperty("has_liked_current_user");
            (0, vitest_1.expect)(profile).not.toHaveProperty("hasLikedCurrentUser");
            // Verify only public fields are present
            (0, vitest_1.expect)(Object.keys(profile).sort()).toEqual(["age", "bio", "id", "interests", "location", "name", "photoUrl"].sort());
        }
    });
    // 2. Swiping pass removes profile from feed, returns matched: false even if they liked user
    (0, vitest_1.it)("POST /swipe pass removes profile from feed and returns matched: false", async () => {
        const swipeRes = await (0, supertest_1.default)(app)
            .post("/swipe")
            .send({ profileId: likedId, action: "pass" });
        (0, vitest_1.expect)(swipeRes.status).toBe(200);
        (0, vitest_1.expect)(swipeRes.body.matched).toBe(false);
        (0, vitest_1.expect)(swipeRes.body).not.toHaveProperty("match");
        const feedRes = await (0, supertest_1.default)(app).get("/feed");
        const ids = feedRes.body.map((p) => p.id);
        (0, vitest_1.expect)(ids).not.toContain(likedId);
    });
    // 3. Swiping like on a profile that liked user returns matched: true and persists in /matches
    (0, vitest_1.it)("POST /swipe like on mutual returns matched: true and appears in GET /matches", async () => {
        const swipeRes = await (0, supertest_1.default)(app)
            .post("/swipe")
            .send({ profileId: likedId, action: "like" });
        (0, vitest_1.expect)(swipeRes.status).toBe(200);
        (0, vitest_1.expect)(swipeRes.body.matched).toBe(true);
        (0, vitest_1.expect)(swipeRes.body.match).toBeDefined();
        (0, vitest_1.expect)(swipeRes.body.match.id).toBe(likedId);
        (0, vitest_1.expect)(swipeRes.body.match).not.toHaveProperty("has_liked_current_user");
        const matchesRes = await (0, supertest_1.default)(app).get("/matches");
        (0, vitest_1.expect)(matchesRes.status).toBe(200);
        const matchIds = matchesRes.body.map((m) => m.id);
        (0, vitest_1.expect)(matchIds).toContain(likedId);
    });
    // 4. Swiping like on a profile that did NOT like user returns matched: false, not in /matches
    (0, vitest_1.it)("POST /swipe like on non-mutual returns matched: false and does not appear in /matches", async () => {
        const swipeRes = await (0, supertest_1.default)(app)
            .post("/swipe")
            .send({ profileId: unlikedId, action: "like" });
        (0, vitest_1.expect)(swipeRes.status).toBe(200);
        (0, vitest_1.expect)(swipeRes.body.matched).toBe(false);
        const matchesRes = await (0, supertest_1.default)(app).get("/matches");
        const matchIds = matchesRes.body.map((m) => m.id);
        (0, vitest_1.expect)(matchIds).not.toContain(unlikedId);
    });
    // 5. Duplicate swipe returns 409
    (0, vitest_1.it)("POST /swipe duplicate returns 409", async () => {
        await (0, supertest_1.default)(app).post("/swipe").send({ profileId: unlikedId, action: "like" });
        const res = await (0, supertest_1.default)(app).post("/swipe").send({ profileId: unlikedId, action: "pass" });
        (0, vitest_1.expect)(res.status).toBe(409);
    });
    // 6. State persists across separate requests
    (0, vitest_1.it)("state persists across requests — swiped profiles stay off feed", async () => {
        const feedBefore = await (0, supertest_1.default)(app).get("/feed");
        const firstId = feedBefore.body[0].id;
        await (0, supertest_1.default)(app).post("/swipe").send({ profileId: firstId, action: "pass" });
        const feedAfter = await (0, supertest_1.default)(app).get("/feed");
        const ids = feedAfter.body.map((p) => p.id);
        (0, vitest_1.expect)(ids).not.toContain(firstId);
        (0, vitest_1.expect)(feedAfter.body.length).toBe(feedBefore.body.length - 1);
    });
    // 7. Invalid payload returns 400
    (0, vitest_1.it)("POST /swipe with invalid payload returns 400", async () => {
        const r1 = await (0, supertest_1.default)(app).post("/swipe").send({ profileId: "abc", action: "like" });
        (0, vitest_1.expect)(r1.status).toBe(400);
        const r2 = await (0, supertest_1.default)(app).post("/swipe").send({ profileId: 1, action: "love" });
        (0, vitest_1.expect)(r2.status).toBe(400);
    });
    // 8. Non-existent profile returns 404
    (0, vitest_1.it)("POST /swipe on non-existent profile returns 404", async () => {
        const res = await (0, supertest_1.default)(app).post("/swipe").send({ profileId: 99999, action: "like" });
        (0, vitest_1.expect)(res.status).toBe(404);
    });
});
