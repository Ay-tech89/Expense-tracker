import { useStore } from "../store/useStore";
import { CloudLightning, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { playClick } from "../utils/sound";

export default function Banner() {
  const { isAuthenticated } = useStore();

  if (isAuthenticated) return null;

  return (
    <div className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-center py-2 px-4 text-xs font-medium flex items-center justify-center gap-2 relative z-30 shadow-sm">
      <CloudLightning className="w-4 h-4 animate-pulse flex-shrink-0" />
      <span>
        You are in <strong>Guest Mode</strong>. Transactions are stored in your browser.
      </span>
      <Link
        to="/auth"
        onClick={playClick}
        className="inline-flex items-center gap-1 bg-white/20 hover:bg-white/30 text-white rounded px-2 py-0.5 ml-2 transition-colors focus:outline-none focus:ring-2 focus:ring-white/40"
      >
        Backup to Cloud <ArrowRight className="w-3 h-3" />
      </Link>
    </div>
  );
}
