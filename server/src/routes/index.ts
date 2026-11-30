import { Router, Request, Response } from "express";
import { getDb } from "../db";
import { getFeed, recordSwipe, getMatches } from "../services/swipe";

const router = Router();

router.get("/feed", (_req: Request, res: Response) => {
  const profiles = getFeed(getDb());
  res.json(profiles);
});

router.post("/swipe", (req: Request, res: Response) => {
  const { profileId, action } = req.body ?? {};

  if (
    typeof profileId !== "number" ||
    !Number.isInteger(profileId) ||
    (action !== "like" && action !== "pass")
  ) {
    res.status(400).json({ error: "Invalid payload. Requires profileId (integer) and action ('like'|'pass')." });
    return;
  }

  try {
    const result = recordSwipe(getDb(), profileId, action);
    res.json(result);
  } catch (err: unknown) {
    const e = err as { status?: number; message?: string };
    res.status(e.status ?? 500).json({ error: e.message ?? "Internal error" });
  }
});

router.get("/matches", (_req: Request, res: Response) => {
  res.json(getMatches(getDb()));
});

export default router;
