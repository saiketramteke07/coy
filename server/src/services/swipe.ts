import Database from "better-sqlite3";
import { Profile, PublicProfile, toPublic } from "../db";

export function getFeed(db: Database.Database): PublicProfile[] {
  const rows = db
    .prepare(
      `SELECT p.* FROM profiles p
       WHERE p.id NOT IN (SELECT profile_id FROM swipes)
       ORDER BY p.id ASC`
    )
    .all() as Profile[];
  return rows.map(toPublic);
}

export type SwipeResult =
  | { success: true; matched: false }
  | { success: true; matched: true; match: PublicProfile };

export function recordSwipe(
  db: Database.Database,
  profileId: number,
  action: "like" | "pass"
): SwipeResult {
  const profile = db
    .prepare("SELECT * FROM profiles WHERE id = ?")
    .get(profileId) as Profile | undefined;

  if (!profile) throw Object.assign(new Error("Profile not found"), { status: 404 });

  const existing = db
    .prepare("SELECT id FROM swipes WHERE profile_id = ?")
    .get(profileId);
  if (existing) throw Object.assign(new Error("Already swiped"), { status: 409 });

  const isMatch = action === "like" && profile.has_liked_current_user === 1;

  db.transaction(() => {
    db.prepare(
      "INSERT INTO swipes (profile_id, action) VALUES (?, ?)"
    ).run(profileId, action);

    if (isMatch) {
      db.prepare(
        "INSERT INTO matches (profile_id) VALUES (?)"
      ).run(profileId);
    }
  })();

  if (isMatch) return { success: true, matched: true, match: toPublic(profile) };
  return { success: true, matched: false };
}

export type MatchEntry = PublicProfile & { matchedAt: string };

export function getMatches(db: Database.Database): MatchEntry[] {
  const rows = db
    .prepare(
      `SELECT p.*, m.matched_at FROM profiles p
       JOIN matches m ON m.profile_id = p.id
       ORDER BY m.matched_at DESC`
    )
    .all() as (Profile & { matched_at: string })[];

  return rows.map((r) => ({ ...toPublic(r), matchedAt: r.matched_at }));
}
