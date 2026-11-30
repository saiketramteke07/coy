import { useState, useEffect, useCallback, useRef } from "react";
import { AnimatePresence } from "framer-motion";
import { Heart, X, Users } from "lucide-react";
import SwipeCard, { ExitCard } from "../components/SwipeCard";
import MatchModal from "../components/MatchModal";
import MatchesList from "../components/MatchesList";
import { fetchFeed, postSwipe, fetchMatches } from "../hooks/api";
import { Profile, MatchEntry } from "../types";

export default function DiscoverPage() {
  const [feed, setFeed] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [exiting, setExiting] = useState<{ profile: Profile; direction: "like" | "pass" } | null>(null);
  const [pendingMatch, setPendingMatch] = useState<Profile | null>(null);
  const [showMatches, setShowMatches] = useState(false);
  const [matches, setMatches] = useState<MatchEntry[]>([]);
  const [matchesLoading, setMatchesLoading] = useState(false);
  const [matchCount, setMatchCount] = useState(0);
  const inFlight = useRef(false);

  useEffect(() => {
    fetchFeed()
      .then(setFeed)
      .finally(() => setLoading(false));
    fetchMatches().then((m) => {
      setMatches(m);
      setMatchCount(m.length);
    });
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowLeft") triggerSwipe("pass");
      if (e.key === "ArrowRight") triggerSwipe("like");
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const triggerSwipe = useCallback(
    async (action: "like" | "pass") => {
      if (inFlight.current || feed.length === 0 || exiting) return;
      inFlight.current = true;

      const top = feed[0];
      setExiting({ profile: top, direction: action });
      setFeed((prev) => prev.slice(1));

      try {
        const result = await postSwipe(top.id, action);
        if (result.matched && result.match) {
          setPendingMatch(result.match);
          const updated = await fetchMatches();
          setMatches(updated);
          setMatchCount(updated.length);
        }
      } catch {
        // swipe already recorded or network error — don't re-add card
      } finally {
        setTimeout(() => {
          setExiting(null);
          inFlight.current = false;
        }, 380);
      }
    },
    [feed, exiting]
  );

  async function openMatches() {
    setShowMatches(true);
    setMatchesLoading(true);
    const m = await fetchMatches();
    setMatches(m);
    setMatchCount(m.length);
    setMatchesLoading(false);
  }

  const topCard = feed[0];
  const nextCard = feed[1];

  return (
    <div className="flex flex-col h-full bg-gray-50 relative overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-5 pb-3 flex-shrink-0">
        <h1 className="text-2xl font-black text-gray-900 tracking-tight">Discover</h1>
        <button
          onClick={openMatches}
          className="relative flex items-center gap-1.5 bg-white border border-gray-200 rounded-full px-3.5 py-2 shadow-sm active:scale-95 transition-transform"
        >
          <Users className="w-4 h-4 text-rose-500" />
          <span className="text-sm font-semibold text-gray-700">Matches</span>
          {matchCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 bg-rose-500 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
              {matchCount}
            </span>
          )}
        </button>
      </div>

      {/* Card deck */}
      <div className="flex-1 relative mx-4 mb-4">
        {loading ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-10 h-10 border-4 border-rose-400 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : feed.length === 0 && !exiting ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-8">
            <div className="text-6xl mb-4">🌍</div>
            <h3 className="text-gray-800 font-bold text-xl mb-2">You've seen everyone nearby</h3>
            <p className="text-gray-500 text-sm">Check back later for new people!</p>
          </div>
        ) : (
          <>
            {/* Next card (behind) */}
            {nextCard && (
              <SwipeCard
                key={`next-${nextCard.id}`}
                profile={nextCard}
                onSwipe={() => {}}
                disabled={true}
                isTop={false}
              />
            )}
            {/* Exiting card animation */}
            {exiting && (
              <ExitCard profile={exiting.profile} direction={exiting.direction} />
            )}
            {/* Top card */}
            {topCard && !exiting && (
              <SwipeCard
                key={topCard.id}
                profile={topCard}
                onSwipe={triggerSwipe}
                disabled={inFlight.current}
                isTop={true}
              />
            )}
          </>
        )}
      </div>

      {/* Action buttons */}
      {!loading && feed.length > 0 && (
        <div className="flex items-center justify-center gap-6 pb-6 flex-shrink-0">
          <button
            onClick={() => triggerSwipe("pass")}
            disabled={inFlight.current || !!exiting}
            className="w-16 h-16 bg-white rounded-full shadow-lg flex items-center justify-center border border-gray-100 active:scale-90 transition-transform disabled:opacity-50"
          >
            <X className="w-7 h-7 text-rose-400" strokeWidth={2.5} />
          </button>
          <button
            onClick={() => triggerSwipe("like")}
            disabled={inFlight.current || !!exiting}
            className="w-16 h-16 bg-white rounded-full shadow-lg flex items-center justify-center border border-gray-100 active:scale-90 transition-transform disabled:opacity-50"
          >
            <Heart className="w-7 h-7 text-emerald-400" strokeWidth={2.5} />
          </button>
        </div>
      )}

      {/* Match modal */}
      {pendingMatch && (
        <MatchModal
          match={pendingMatch}
          onKeepSwiping={() => setPendingMatch(null)}
          onViewMatches={() => {
            setPendingMatch(null);
            openMatches();
          }}
        />
      )}

      {/* Matches drawer */}
      <AnimatePresence>
        {showMatches && (
          <div className="absolute inset-0 z-40 flex flex-col bg-gray-50">
            <div className="flex items-center justify-between px-5 pt-5 pb-3 flex-shrink-0 border-b border-gray-100">
              <h2 className="text-xl font-black text-gray-900">Your Matches</h2>
              <button
                onClick={() => setShowMatches(false)}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 active:scale-90 transition-transform"
              >
                <X className="w-4 h-4 text-gray-600" />
              </button>
            </div>
            <MatchesList matches={matches} loading={matchesLoading} />
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
