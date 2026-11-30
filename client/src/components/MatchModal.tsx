import { motion, AnimatePresence } from "framer-motion";
import { Heart, X } from "lucide-react";
import { Profile } from "../types";

type Props = {
  match: Profile;
  onKeepSwiping: () => void;
  onViewMatches: () => void;
};

export default function MatchModal({ match, onKeepSwiping, onViewMatches }: Props) {
  return (
    <AnimatePresence>
      <motion.div
        className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-b from-rose-500 to-pink-600 px-6"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        transition={{ type: "spring", stiffness: 260, damping: 22 }}
      >
        {/* Burst icon */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: [0, 1.3, 1] }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="mb-4"
        >
          <Heart className="w-16 h-16 text-white fill-white" />
        </motion.div>

        <h1 className="text-white text-4xl font-black tracking-tight mb-1">It's a Match!</h1>
        <p className="text-white/80 text-base mb-6">You and {match.name} liked each other</p>

        {/* Match photo */}
        <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white shadow-xl mb-8">
          <img src={match.photoUrl} alt={match.name} className="w-full h-full object-cover" />
        </div>

        <button
          onClick={onViewMatches}
          className="w-full bg-white text-rose-500 font-bold py-3.5 rounded-2xl text-base mb-3 shadow-md active:scale-95 transition-transform"
        >
          View Matches
        </button>
        <button
          onClick={onKeepSwiping}
          className="w-full bg-white/20 text-white font-semibold py-3.5 rounded-2xl text-base active:scale-95 transition-transform"
        >
          Keep Swiping
        </button>
      </motion.div>
    </AnimatePresence>
  );
}
