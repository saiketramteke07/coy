import { Profile, MatchEntry } from "../types";

export async function fetchFeed(): Promise<Profile[]> {
  const res = await fetch("/feed");
  if (!res.ok) throw new Error("Failed to fetch feed");
  return res.json();
}

export async function postSwipe(
  profileId: number,
  action: "like" | "pass"
): Promise<{ success: boolean; matched: boolean; match?: Profile }> {
  const res = await fetch("/swipe", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ profileId, action }),
  });
  if (!res.ok) throw new Error(`Swipe failed: ${res.status}`);
  return res.json();
}

export async function fetchMatches(): Promise<MatchEntry[]> {
  const res = await fetch("/matches");
  if (!res.ok) throw new Error("Failed to fetch matches");
  return res.json();
}
