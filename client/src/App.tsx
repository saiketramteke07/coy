import { useState } from "react";
import { Home, Compass } from "lucide-react";
import { Tab } from "./types";
import HomePage from "./pages/HomePage";
import DiscoverPage from "./pages/DiscoverPage";

export default function App() {
  const [tab, setTab] = useState<Tab>("discover");

  return (
    <div className="min-h-screen bg-gray-200 flex items-center justify-center">
      {/* Mobile frame */}
      <div className="w-full max-w-md h-screen max-h-[900px] bg-gray-50 flex flex-col relative overflow-hidden shadow-2xl rounded-none sm:rounded-3xl">
        {/* Page content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {tab === "home" ? <HomePage /> : <DiscoverPage />}
        </div>

        {/* Bottom tab bar */}
        <nav className="flex-shrink-0 flex border-t border-gray-100 bg-white">
          {(["home", "discover"] as Tab[]).map((t) => {
            const active = tab === t;
            return (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`flex-1 flex flex-col items-center py-3 gap-1 transition-colors ${
                  active ? "text-rose-500" : "text-gray-400"
                }`}
              >
                {t === "home" ? (
                  <Home className="w-5 h-5" strokeWidth={active ? 2.5 : 2} />
                ) : (
                  <Compass className="w-5 h-5" strokeWidth={active ? 2.5 : 2} />
                )}
                <span className="text-xs font-medium capitalize">{t}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
