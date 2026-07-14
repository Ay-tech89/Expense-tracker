import { useEffect, useState } from "react";
import { useStore } from "../store/useStore";
import { Plus, Trash2, PiggyBank, Edit2, AlertCircle, Info, Calendar } from "lucide-react";
import BudgetModal from "../components/BudgetModal";
import { playClick } from "../utils/sound";
import { Budget } from "../types";

const ALL_CATEGORIES = [
  "Food",
  "Housing",
  "Utilities",
  "Transport",
  "Entertainment",
  "Health",
  "Other",
];

const MONTHS = [
  { value: 1, label: "January" },
  { value: 2, label: "February" },
  { value: 3, label: "March" },
  { value: 4, label: "April" },
  { value: 5, label: "May" },
  { value: 6, label: "June" },
  { value: 7, label: "July" },
  { value: 8, label: "August" },
  { value: 9, label: "September" },
  { value: 10, label: "October" },
  { value: 11, label: "November" },
  { value: 12, label: "December" },
];

export default function Budgets() {
  const { budgets, fetchBudgets, removeBudget, setToast } = useStore();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCat, setSelectedCat] = useState<string | undefined>(undefined);
  const [selectedLimit, setSelectedLimit] = useState<number | undefined>(undefined);

  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);

  const loadBudgets = () => {
    fetchBudgets(year, month);
  };

  useEffect(() => {
    loadBudgets();
  }, [year, month]);

  const handleEdit = (b: Budget) => {
    playClick();
    setSelectedCat(b.category);
    setSelectedLimit(b.limit);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    playClick();
    if (confirm("Are you sure you want to remove this category budget?")) {
      await removeBudget(id);
      setToast({ message: "Budget removed successfully.", type: "info" });
    }
  };

  const handleCreateNew = () => {
    playClick();
    setSelectedCat(undefined);
    setSelectedLimit(undefined);
    setIsModalOpen(true);
  };

  const handleQuickAdd = (categoryName: string) => {
    playClick();
    setSelectedCat(categoryName);
    setSelectedLimit(undefined);
    setIsModalOpen(true);
  };

  // Find categories that don't have budgets configured
  const categoriesWithBudget = budgets.map((b) => b.category);
  const remainingCategories = ALL_CATEGORIES.filter((c) => !categoriesWithBudget.includes(c));

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(val);
  };

  return (
    <div className="space-y-8 animate-fade-in pb-12 text-zinc-900 dark:text-zinc-50">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
            Budgets
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Track category spending limits and prevent overspending.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Month/Year Picker */}
          <div className="inline-flex items-center border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 rounded-lg px-2 py-1.5 shadow-sm text-sm">
            <Calendar className="w-4 h-4 text-zinc-400 mr-2" />
            <select
              value={month}
              onChange={(e) => {
                playClick();
                setMonth(parseInt(e.target.value));
              }}
              className="bg-transparent border-none focus:ring-0 mr-1 text-zinc-700 dark:text-zinc-300 font-semibold"
            >
              {MONTHS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
            <select
              value={year}
              onChange={(e) => {
                playClick();
                setYear(parseInt(e.target.value));
              }}
              className="bg-transparent border-none focus:ring-0 text-zinc-700 dark:text-zinc-300 font-semibold"
            >
              {[2025, 2026, 2027].map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={handleCreateNew}
            className="inline-flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-lg text-xs font-semibold shadow transition-colors"
          >
            <Plus className="w-4 h-4" /> Set Limit
          </button>
        </div>
      </div>

      {/* Main Budget Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Active Budgets List */}
        <div className="lg:col-span-2 space-y-6">
          {budgets.length > 0 ? (
            budgets.map((b) => {
              const spent = b.currentSpent || 0;
              const ratio = Math.min(100, Math.round((spent / b.limit) * 100));
              const remaining = Math.max(0, b.limit - spent);

              let statusColor = "text-emerald-500 bg-emerald-50 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/50";
              let barColor = "bg-brand-600";
              let statusLabel = "GOOD";

              if (spent > b.limit) {
                statusColor = "text-rose-600 bg-rose-50 border-rose-200 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900/50";
                barColor = "bg-rose-500";
                statusLabel = "EXCEEDED";
              } else if (ratio >= 80) {
                statusColor = "text-amber-600 bg-amber-50 border-amber-200 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/50";
                barColor = "bg-amber-500";
                statusLabel = "WARNING";
              }

              return (
                <div
                  key={b.id}
                  className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 rounded-xl shadow-sm space-y-4 hover:shadow transition-all"
                >
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-brand-50 dark:bg-brand-950/30 text-brand-600 dark:text-brand-400 rounded-lg">
                        <PiggyBank className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-zinc-950 dark:text-white">
                          {b.category}
                        </h4>
                        <span className="text-[10px] font-semibold font-mono text-zinc-400 dark:text-zinc-500 uppercase">
                          {MONTHS.find((m) => m.value === month)?.label} {year}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      {/* Warning Tag */}
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-[9px] font-bold border ${statusColor}`}>
                        {statusLabel}
                      </span>

                      {/* Actions */}
                      <div className="flex items-center border border-zinc-200 dark:border-zinc-800 rounded-lg overflow-hidden bg-zinc-50 dark:bg-zinc-900">
                        <button
                          onClick={() => handleEdit(b)}
                          className="p-1.5 hover:bg-zinc-150 dark:hover:bg-zinc-800 text-zinc-500 hover:text-zinc-800 transition-colors"
                          title="Edit"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(b.id)}
                          className="p-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-zinc-500 hover:text-rose-600 transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Limits and math */}
                  <div className="grid grid-cols-3 gap-2 text-center py-2 bg-zinc-50 dark:bg-zinc-950/20 border border-zinc-100 dark:border-zinc-850 rounded-lg">
                    <div>
                      <p className="text-[10px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase">Budget Limit</p>
                      <p className="text-sm font-bold mt-0.5 font-mono text-zinc-700 dark:text-zinc-200">{formatCurrency(b.limit)}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase">Total Spent</p>
                      <p className={`text-sm font-bold mt-0.5 font-mono ${spent > b.limit ? "text-rose-600" : "text-zinc-700 dark:text-zinc-200"}`}>
                        {formatCurrency(spent)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase">Remaining</p>
                      <p className="text-sm font-bold mt-0.5 font-mono text-emerald-600">
                        {spent > b.limit ? "$0.00" : formatCurrency(remaining)}
                      </p>
                    </div>
                  </div>

                  {/* Progress Gauge */}
                  <div className="space-y-1">
                    <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2.5 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full transition-all duration-500 ${barColor}`} style={{ width: `${ratio}%` }}></div>
                    </div>
                    <div className="flex justify-between text-[10px] text-zinc-400">
                      <span>0%</span>
                      <span>Spent: {ratio}%</span>
                      <span>100%</span>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="flex flex-col items-center justify-center py-16 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm text-zinc-400 dark:text-zinc-650">
              <PiggyBank className="w-12 h-12 text-zinc-300 dark:text-zinc-750 mb-3" />
              <h5 className="font-semibold text-sm">No Budgets Formed</h5>
              <p className="text-xs text-zinc-500 mt-1 max-w-xs text-center">
                Set monthly limits on spend categories to monitor cash outflows.
              </p>
              <button
                onClick={handleCreateNew}
                className="mt-4 bg-brand-600 text-white font-semibold text-xs px-4 py-2 rounded-lg transition-colors hover:bg-brand-700"
              >
                Set First Budget
              </button>
            </div>
          )}
        </div>

        {/* Quick Add Sidebar */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 rounded-xl shadow-sm h-fit space-y-4">
          <h4 className="font-bold text-sm text-zinc-950 dark:text-white flex items-center gap-2">
            <Info className="w-4.5 h-4.5 text-zinc-400" /> Untracked Categories
          </h4>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Set budget guidelines for these remaining spending categories:
          </p>

          <div className="space-y-2 pt-2">
            {remainingCategories.length > 0 ? (
              remainingCategories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => handleQuickAdd(cat)}
                  className="w-full flex justify-between items-center px-4 py-2.5 text-xs font-semibold border border-zinc-200 dark:border-zinc-800 rounded-lg hover:border-brand-500 hover:bg-brand-50/20 hover:text-brand-600 dark:hover:text-brand-400 transition-all text-left text-zinc-700 dark:text-zinc-300 group"
                >
                  <span>{cat}</span>
                  <span className="text-[10px] text-zinc-400 group-hover:text-brand-500 transition-colors">
                    + Set limit
                  </span>
                </button>
              ))
            ) : (
              <p className="text-xs text-center py-6 text-zinc-400 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-lg">
                🎉 All categories have active budgets configured!
              </p>
            )}
          </div>
        </div>

      </div>

      {/* Modal */}
      <BudgetModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          loadBudgets();
        }}
        initialCategory={selectedCat}
        initialLimit={selectedLimit}
      />
    </div>
  );
}
