import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { X, Loader2 } from "lucide-react";
import { useStore } from "../store/useStore";
import { playClick } from "../utils/sound";

interface BudgetModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialCategory?: string;
  initialLimit?: number;
}

const CATEGORIES = [
  "Food",
  "Housing",
  "Utilities",
  "Transport",
  "Entertainment",
  "Health",
  "Other",
];

export default function BudgetModal({ isOpen, onClose, initialCategory, initialLimit }: BudgetModalProps) {
  const { addOrUpdateBudget, isLoading, setToast } = useStore();

  const [category, setCategory] = useState("Food");
  const [limit, setLimit] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (initialCategory) {
      setCategory(initialCategory);
      setLimit(initialLimit !== undefined ? String(initialLimit) : "");
    } else {
      setCategory("Food");
      setLimit("");
    }
    setErrors({});
  }, [initialCategory, initialLimit, isOpen]);

  if (!isOpen) return null;

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!limit) {
      newErrors.limit = "Limit is required";
    } else {
      const parsed = parseFloat(limit);
      if (isNaN(parsed) || parsed < 0) {
        newErrors.limit = "Limit must be a positive number";
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    playClick();

    if (!validate()) return;

    const now = new Date();
    const payload = {
      category,
      limit: parseFloat(limit),
      period: "MONTHLY" as const,
      year: now.getFullYear(),
      month: now.getMonth() + 1,
    };

    await addOrUpdateBudget(payload);
    setToast({ message: `Budget for ${category} saved successfully!`, type: "success" });
    onClose();
  };

  return createPortal(
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          playClick();
          onClose();
        }
      }}
      className="fixed inset-0 z-50 overflow-y-auto bg-zinc-950/60 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 w-full max-w-sm rounded-xl shadow-xl overflow-hidden animate-fade-in text-zinc-900 dark:text-zinc-50">
        
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50">
          <h3 className="font-semibold text-base">
            {initialCategory ? "Edit Category Budget" : "Set Category Budget"}
          </h3>
          <button
            onClick={() => {
              playClick();
              onClose();
            }}
            className="p-1 rounded-md text-zinc-400 hover:bg-zinc-150 dark:hover:bg-zinc-800/50 hover:text-zinc-600 dark:hover:text-zinc-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          {/* Category */}
          <div>
            <label htmlFor="budget-category" className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
              Category
            </label>
            <select
              id="budget-category"
              value={category}
              disabled={!!initialCategory}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full text-sm px-3.5 py-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/20 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:focus:ring-brand-950/30 transition-all disabled:opacity-75"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Limit */}
          <div>
            <label htmlFor="budget-limit" className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
              Monthly Budget Limit
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-zinc-400 font-medium">₹</span>
              <input
                type="number"
                id="budget-limit"
                step="1"
                min="0"
                value={limit}
                onChange={(e) => setLimit(e.target.value)}
                placeholder="500"
                className={`w-full text-sm pl-8 pr-3.5 py-2.5 rounded-lg border bg-zinc-50/50 dark:bg-zinc-950/20 focus:outline-none focus:ring-2 transition-all ${
                  errors.limit
                    ? "border-rose-300 focus:ring-rose-200 dark:border-rose-900/50"
                    : "border-zinc-200 dark:border-zinc-800 focus:border-brand-500 focus:ring-brand-100 dark:focus:ring-brand-950/30"
                }`}
              />
            </div>
            {errors.limit && (
              <span className="text-xs text-rose-600 dark:text-rose-400 mt-1 block">
                {errors.limit}
              </span>
            )}
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-4 border-t border-zinc-200 dark:border-zinc-800">
            <button
              type="button"
              onClick={() => {
                playClick();
                onClose();
              }}
              className="px-4 py-2 text-xs font-semibold border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-lg shadow transition-colors disabled:opacity-75"
            >
              {isLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Save Budget
            </button>
          </div>

        </form>
      </div>
    </div>,
    document.body
  );
}
