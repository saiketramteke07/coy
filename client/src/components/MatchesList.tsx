import { MatchEntry } from "../types";
import { MapPin, Clock } from "lucide-react";

type Props = {
  matches: MatchEntry[];
  loading: boolean;
};

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function MatchesList({ matches, loading }: Props) {
  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-rose-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (matches.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center px-8 text-center">
        <div className="text-5xl mb-4">💌</div>
        <h3 className="text-gray-800 font-bold text-xl mb-2">No matches yet</h3>
        <p className="text-gray-500 text-sm">Keep swiping to find your first match!</p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
      {matches.map((m) => (
        <div key={m.id} className="flex items-center gap-3 bg-white rounded-2xl p-3 shadow-sm">
          <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0">
            <img src={m.photoUrl} alt={m.name} className="w-full h-full object-cover" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-gray-900 text-base">
              {m.name}, {m.age}
            </p>
            <p className="text-gray-500 text-xs flex items-center gap-1 mt-0.5">
              <MapPin className="w-3 h-3" /> {m.location}
            </p>
            <p className="text-gray-400 text-xs flex items-center gap-1 mt-0.5">
              <Clock className="w-3 h-3" /> Matched {timeAgo(m.matchedAt)}
            </p>
          </div>
          <div className="w-8 h-8 bg-rose-100 rounded-full flex items-center justify-center flex-shrink-0">
            <span className="text-rose-500 text-sm">❤️</span>
          </div>
        </div>
      ))}
    </div>
  );
}
