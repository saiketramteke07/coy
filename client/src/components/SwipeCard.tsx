import { useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useTransform,
  AnimatePresence,
} from "framer-motion";
import { Profile } from "../types";

const SWIPE_THRESHOLD = 100;

type Props = {
  profile: Profile;
  onSwipe: (action: "like" | "pass") => void;
  disabled: boolean;
  isTop: boolean;
};

export default function SwipeCard({ profile, onSwipe, disabled, isTop }: Props) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-20, 20]);
  const likeOpacity = useTransform(x, [20, 100], [0, 1]);
  const passOpacity = useTransform(x, [-100, -20], [1, 0]);
  const [imgError, setImgError] = useState(false);

  function handleDragEnd(_: unknown, info: { offset: { x: number } }) {
    if (disabled) return;
    if (info.offset.x > SWIPE_THRESHOLD) onSwipe("like");
    else if (info.offset.x < -SWIPE_THRESHOLD) onSwipe("pass");
    else x.set(0);
  }

  if (!isTop) {
    return (
      <div className="absolute inset-0 scale-95 translate-y-3 rounded-3xl overflow-hidden shadow-md bg-white">
        <img
          src={imgError ? `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.name)}&size=600` : profile.photoUrl}
          alt={profile.name}
          className="w-full h-full object-cover"
          onError={() => setImgError(true)}
        />
      </div>
    );
  }

  return (
    <motion.div
      className="absolute inset-0 rounded-3xl overflow-hidden shadow-xl bg-white cursor-grab active:cursor-grabbing select-none"
      style={{ x, rotate }}
      drag={disabled ? false : "x"}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.9}
      onDragEnd={handleDragEnd}
      animate={{ x: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
    >
      {/* Photo */}
      <img
        src={imgError ? `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.name)}&size=600` : profile.photoUrl}
        alt={profile.name}
        className="w-full h-full object-cover"
        onError={() => setImgError(true)}
        draggable={false}
      />

      {/* LIKE stamp */}
      <motion.div
        className="absolute top-10 left-6 border-4 border-emerald-400 text-emerald-400 font-black text-3xl px-3 py-1 rounded-lg rotate-[-20deg] pointer-events-none"
        style={{ opacity: likeOpacity }}
      >
        LIKE
      </motion.div>

      {/* PASS stamp */}
      <motion.div
        className="absolute top-10 right-6 border-4 border-rose-400 text-rose-400 font-black text-3xl px-3 py-1 rounded-lg rotate-[20deg] pointer-events-none"
        style={{ opacity: passOpacity }}
      >
        PASS
      </motion.div>

      {/* Info overlay */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-5 pt-16">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-white text-2xl font-bold leading-tight">
              {profile.name}, {profile.age}
            </h2>
            <p className="text-white/80 text-sm mt-0.5">{profile.location}</p>
          </div>
        </div>
        <p className="text-white/90 text-sm mt-2 line-clamp-2">{profile.bio}</p>
        <div className="flex flex-wrap gap-1.5 mt-3">
          {profile.interests.map((tag) => (
            <span
              key={tag}
              className="bg-white/20 backdrop-blur-sm text-white text-xs px-2.5 py-1 rounded-full"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

// Animated exit wrapper used by the deck
type ExitCardProps = {
  profile: Profile;
  direction: "like" | "pass";
};

export function ExitCard({ profile, direction }: ExitCardProps) {
  const [imgError, setImgError] = useState(false);
  const xTarget = direction === "like" ? 600 : -600;

  return (
    <AnimatePresence>
      <motion.div
        key={profile.id}
        className="absolute inset-0 rounded-3xl overflow-hidden shadow-xl bg-white"
        initial={{ x: 0, rotate: 0, opacity: 1 }}
        animate={{ x: xTarget, rotate: direction === "like" ? 20 : -20, opacity: 0 }}
        transition={{ duration: 0.35, ease: "easeIn" }}
      >
        <img
          src={imgError ? `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.name)}&size=600` : profile.photoUrl}
          alt={profile.name}
          className="w-full h-full object-cover"
          onError={() => setImgError(true)}
        />
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-5 pt-16">
          <h2 className="text-white text-2xl font-bold">{profile.name}, {profile.age}</h2>
          <p className="text-white/80 text-sm">{profile.location}</p>
        </div>
        {/* Stamp on exit */}
        <div
          className={`absolute top-10 ${direction === "like" ? "left-6 border-emerald-400 text-emerald-400 rotate-[-20deg]" : "right-6 border-rose-400 text-rose-400 rotate-[20deg]"} border-4 font-black text-3xl px-3 py-1 rounded-lg`}
        >
          {direction === "like" ? "LIKE" : "PASS"}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
