import { useEffect, useState } from "react";
import { useStore } from "../store/useStore";
import { Plus, Trash2, Edit2, Coins, Calendar, CheckCircle2, ChevronRight } from "lucide-react";
import GoalModal from "../components/GoalModal";
import { playClick } from "../utils/sound";
import { Goal } from "../types";

export default function Goals() {
  const { goals, fetchGoals, removeGoal, setToast } = useStore();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<Goal | undefined>(undefined);
  const [modalMode, setModalMode] = useState<"create" | "edit" | "deposit">("create");

  useEffect(() => {
    fetchGoals();
  }, [fetchGoals]);

  const handleCreateNew = () => {
    playClick();
    setSelectedGoal(undefined);
    setModalMode("create");
    setIsModalOpen(true);
  };

  const handleEdit = (goal: Goal) => {
    playClick();
    setSelectedGoal(goal);
    setModalMode("edit");
    setIsModalOpen(true);
  };

  const handleDeposit = (goal: Goal) => {
    playClick();
    setSelectedGoal(goal);
    setModalMode("deposit");
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    playClick();
    if (confirm("Are you sure you want to delete this savings goal?")) {
      await removeGoal(id);
      setToast({ message: "Savings goal deleted.", type: "info" });
    }
  };

  const formatDate = (isoString: string) => {
    return new Date(isoString).toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    });
  };

  const getRemainingTime = (isoString: string) => {
    const target = new Date(isoString).getTime();
    const now = new Date().getTime();
    const diff = target - now;

    if (diff <= 0) return "Target date reached";

    const months = Math.ceil(diff / (1000 * 60 * 60 * 24 * 30.5));
    if (months === 1) return "1 month remaining";
    return `${months} months remaining`;
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(val);
  };

  return (
    <div className="space-y-8 animate-fade-in pb-12 text-zinc-900 dark:text-zinc-50">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
            Savings Goals
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Build financial discipline by tracking funds for future plans.
          </p>
        </div>

        <button
          onClick={handleCreateNew}
          className="inline-flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-lg text-xs font-semibold shadow transition-colors"
        >
          <Plus className="w-4 h-4" /> New Goal
        </button>
      </div>

      {/* Grid of Goals */}
      {goals.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {goals.map((g) => {
            const ratio = Math.min(100, Math.round((g.currentAmount / g.targetAmount) * 100));

            return (
              <div
                key={g.id}
                className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 rounded-xl shadow-sm space-y-4 hover:shadow transition-all relative overflow-hidden group"
              >
                {/* Completed Banner background */}
                {g.isCompleted && (
                  <div className="absolute top-0 right-0 bg-emerald-500/10 text-emerald-500 p-1.5 rounded-bl-xl">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                )}

                <div className="flex justify-between items-start pr-6">
                  <div>
                    <h3 className="font-bold text-base text-zinc-950 dark:text-white flex items-center gap-2">
                      {g.name}
                    </h3>
                    <div className="flex items-center gap-1.5 text-xs text-zinc-400 dark:text-zinc-500 mt-1">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>By {formatDate(g.targetDate)}</span>
                      <span>&bull;</span>
                      <span>{getRemainingTime(g.targetDate)}</span>
                    </div>
                  </div>
                </div>

                {/* Amount Progress Math */}
                <div className="flex justify-between items-end border-b border-zinc-100 dark:border-zinc-850 pb-3">
                  <div>
                    <p className="text-[10px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase">
                      Current Saved
                    </p>
                    <p className="text-xl font-bold font-mono text-emerald-600">
                      {formatCurrency(g.currentAmount)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase">
                      Target Goal
                    </p>
                    <p className="text-sm font-semibold font-mono text-zinc-500 dark:text-zinc-300">
                      {formatCurrency(g.targetAmount)}
                    </p>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold text-zinc-500">
                    <span>{ratio}% Saved</span>
                    <span>{formatCurrency(Math.max(0, g.targetAmount - g.currentAmount))} left</span>
                  </div>
                  <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        g.isCompleted ? "bg-emerald-500" : "bg-brand-600"
                      }`}
                      style={{ width: `${ratio}%` }}
                    ></div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex justify-between items-center pt-2">
                  <div className="flex items-center border border-zinc-200 dark:border-zinc-800 rounded-lg overflow-hidden bg-zinc-50 dark:bg-zinc-900">
                    <button
                      onClick={() => handleEdit(g)}
                      className="p-2 hover:bg-zinc-150 dark:hover:bg-zinc-800 text-zinc-500 hover:text-zinc-800 transition-colors"
                      title="Edit Goal"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(g.id)}
                      className="p-2 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-zinc-500 hover:text-rose-600 transition-colors"
                      title="Delete Goal"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    onClick={() => handleDeposit(g)}
                    className="inline-flex items-center gap-1.5 bg-brand-50 hover:bg-brand-100 text-brand-650 dark:bg-brand-950/20 dark:text-brand-400 hover:dark:bg-brand-950/40 border border-brand-200/55 dark:border-brand-900/30 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors"
                  >
                    <Coins className="w-3.5 h-3.5" /> Transfer Savings
                  </button>
                </div>

              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm text-zinc-400 dark:text-zinc-650">
          <Coins className="w-12 h-12 text-zinc-300 dark:text-zinc-750 mb-3" />
          <h5 className="font-semibold text-sm">No Active Goals</h5>
          <p className="text-xs text-zinc-500 mt-1 max-w-xs text-center">
            Define savings goals for items like vacations, emergency funds, or equipment.
          </p>
          <button
            onClick={handleCreateNew}
            className="mt-4 bg-brand-600 text-white font-semibold text-xs px-4 py-2 rounded-lg transition-colors hover:bg-brand-700"
          >
            Create Your First Goal
          </button>
        </div>
      )}

      {/* Modal */}
      <GoalModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          fetchGoals();
        }}
        goalToEdit={selectedGoal}
        mode={modalMode}
      />
    </div>
  );
}
