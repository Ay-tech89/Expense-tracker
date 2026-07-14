import { useEffect } from "react";
import { useStore } from "../store/useStore";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { playSuccess, playWarning } from "../utils/sound";

export default function Toast() {
  const { toast, setToast } = useStore();

  useEffect(() => {
    if (!toast) return;

    // Trigger appropriate sound effect on render
    if (toast.type === "success") {
      playSuccess();
    } else if (toast.type === "error") {
      playWarning();
    }

    const timer = setTimeout(() => {
      setToast(null);
    }, 4000);

    return () => clearTimeout(timer);
  }, [toast, setToast]);

  if (!toast) return null;

  const bgClass =
    toast.type === "success"
      ? "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900/50"
      : toast.type === "error"
      ? "bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/30 dark:text-rose-400 dark:border-rose-900/50"
      : "bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-950/30 dark:text-blue-400 dark:border-blue-900/50";

  return (
    <div className="fixed bottom-5 right-5 z-50 animate-fade-in">
      <div
        className={`flex items-center gap-3 px-4 py-3 rounded-lg border shadow-sm max-w-sm ${bgClass}`}
        role="alert"
      >
        {toast.type === "success" && <CheckCircle2 className="w-5 h-5 flex-shrink-0" />}
        {toast.type === "error" && <AlertCircle className="w-5 h-5 flex-shrink-0" />}
        {toast.type === "info" && <Info className="w-5 h-5 flex-shrink-0" />}
        
        <p className="text-sm font-medium pr-2">{toast.message}</p>
        
        <button
          onClick={() => setToast(null)}
          className="ml-auto p-1 rounded-md hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
          aria-label="Close"
        >
          <X className="w-4 h-4 opacity-70 hover:opacity-100" />
        </button>
      </div>
    </div>
  );
}
