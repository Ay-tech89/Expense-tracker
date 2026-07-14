import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { X, Loader2 } from "lucide-react";
import { useStore } from "../store/useStore";
import { playClick } from "../utils/sound";
import { Goal } from "../types";

interface GoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  goalToEdit?: Goal;
  mode: "create" | "edit" | "deposit";
}

export default function GoalModal({ isOpen, onClose, goalToEdit, mode }: GoalModalProps) {
  const { addGoal, editGoal, depositToGoal, isLoading, setToast } = useStore();

  const [name, setName] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [depositAmount, setDepositAmount] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen) {
      if (mode === "edit" && goalToEdit) {
        setName(goalToEdit.name);
        setTargetAmount(String(goalToEdit.targetAmount));
        setTargetDate(goalToEdit.targetDate.split("T")[0]);
      } else {
        setName("");
        setTargetAmount("");
        setTargetDate(new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]); // 1 year out default
      }
      setDepositAmount("");
      setErrors({});
    }
  }, [isOpen, mode, goalToEdit]);

  if (!isOpen) return null;

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (mode === "create" || mode === "edit") {
      if (!name.trim()) newErrors.name = "Goal name is required";
      if (!targetAmount) {
        newErrors.targetAmount = "Target amount is required";
      } else {
        const parsed = parseFloat(targetAmount);
        if (isNaN(parsed) || parsed <= 0) {
          newErrors.targetAmount = "Target must be a positive number";
        }
      }
      if (!targetDate) newErrors.targetDate = "Target date is required";
    } else if (mode === "deposit") {
      if (!depositAmount) {
        newErrors.depositAmount = "Amount is required";
      } else {
        const parsed = parseFloat(depositAmount);
        if (isNaN(parsed) || parsed === 0) {
          newErrors.depositAmount = "Amount must be a non-zero number";
        }
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    playClick();

    if (!validate()) return;

    if (mode === "create") {
      const payload = {
        name: name.trim(),
        targetAmount: parseFloat(targetAmount),
        targetDate: new Date(targetDate).toISOString(),
      };
      await addGoal(payload);
      setToast({ message: `Savings goal "${payload.name}" created!`, type: "success" });
    } else if (mode === "edit" && goalToEdit) {
      const payload = {
        name: name.trim(),
        targetAmount: parseFloat(targetAmount),
        targetDate: new Date(targetDate).toISOString(),
      };
      await editGoal(goalToEdit.id, payload);
      setToast({ message: "Savings goal updated!", type: "success" });
    } else if (mode === "deposit" && goalToEdit) {
      const amt = parseFloat(depositAmount);
      await depositToGoal(goalToEdit.id, amt);
      setToast({
        message: amt > 0 ? `Successfully deposited ₹${amt}!` : `Successfully withdrew ₹${Math.abs(amt)}!`,
        type: "success",
      });
    }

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
            {mode === "create" && "New Savings Goal"}
            {mode === "edit" && "Edit Savings Goal"}
            {mode === "deposit" && `Contribute to ${goalToEdit?.name}`}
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
          
          {(mode === "create" || mode === "edit") && (
            <>
              {/* Goal Name */}
              <div>
                <label htmlFor="goal-name" className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
                  Goal Name
                </label>
                <input
                  type="text"
                  id="goal-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Vacation Fund or New MacBook"
                  className={`w-full text-sm px-3.5 py-2.5 rounded-lg border bg-zinc-50/50 dark:bg-zinc-950/20 focus:outline-none focus:ring-2 transition-all ${
                    errors.name
                      ? "border-rose-300 focus:ring-rose-200 dark:border-rose-900/50"
                      : "border-zinc-200 dark:border-zinc-800 focus:border-brand-500 focus:ring-brand-100 dark:focus:ring-brand-950/30"
                  }`}
                />
                {errors.name && (
                  <span className="text-xs text-rose-600 dark:text-rose-400 mt-1 block">
                    {errors.name}
                  </span>
                )}
              </div>

              {/* Target Amount */}
              <div>
                <label htmlFor="goal-target" className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
                  Target Saving Amount
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-zinc-400 font-medium">₹</span>
                  <input
                    type="number"
                    id="goal-target"
                    step="10"
                    min="0"
                    value={targetAmount}
                    onChange={(e) => setTargetAmount(e.target.value)}
                    placeholder="2500"
                    className={`w-full text-sm pl-8 pr-3.5 py-2.5 rounded-lg border bg-zinc-50/50 dark:bg-zinc-950/20 focus:outline-none focus:ring-2 transition-all ${
                      errors.targetAmount
                        ? "border-rose-300 focus:ring-rose-200 dark:border-rose-900/50"
                        : "border-zinc-200 dark:border-zinc-800 focus:border-brand-500 focus:ring-brand-100 dark:focus:ring-brand-950/30"
                    }`}
                  />
                </div>
                {errors.targetAmount && (
                  <span className="text-xs text-rose-600 dark:text-rose-400 mt-1 block">
                    {errors.targetAmount}
                  </span>
                )}
              </div>

              {/* Target Date */}
              <div>
                <label htmlFor="goal-date" className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
                  Target Completion Date
                </label>
                <input
                  type="date"
                  id="goal-date"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className={`w-full text-sm px-3.5 py-2 rounded-lg border bg-zinc-50/50 dark:bg-zinc-950/20 focus:outline-none focus:ring-2 transition-all ${
                    errors.targetDate
                      ? "border-rose-300 focus:ring-rose-200 dark:border-rose-900/50"
                      : "border-zinc-200 dark:border-zinc-800 focus:border-brand-500 focus:ring-brand-100 dark:focus:ring-brand-950/30"
                  }`}
                />
                {errors.targetDate && (
                  <span className="text-xs text-rose-600 dark:text-rose-400 mt-1 block">
                    {errors.targetDate}
                  </span>
                )}
              </div>
            </>
          )}

          {mode === "deposit" && (
            <>
              {/* Deposit/Withdraw Amount */}
              <div>
                <label htmlFor="deposit-amount" className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
                  Contribution Amount
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-zinc-400 font-medium">₹</span>
                  <input
                    type="number"
                    id="deposit-amount"
                    step="5"
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(e.target.value)}
                    placeholder="Enter positive to deposit, negative to withdraw"
                    className={`w-full text-sm pl-8 pr-3.5 py-2.5 rounded-lg border bg-zinc-50/50 dark:bg-zinc-950/20 focus:outline-none focus:ring-2 transition-all ${
                      errors.depositAmount
                        ? "border-rose-300 focus:ring-rose-200 dark:border-rose-900/50"
                        : "border-zinc-200 dark:border-zinc-800 focus:border-brand-500 focus:ring-brand-100 dark:focus:ring-brand-950/30"
                    }`}
                  />
                </div>
                <p className="text-[10px] text-zinc-400 mt-1">
                  Use negative values (e.g. -50) to withdraw/adjust savings.
                </p>
                {errors.depositAmount && (
                  <span className="text-xs text-rose-600 dark:text-rose-400 mt-1 block">
                    {errors.depositAmount}
                  </span>
                )}
              </div>
            </>
          )}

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
              {mode === "create" && "Create Goal"}
              {mode === "edit" && "Save Changes"}
              {mode === "deposit" && "Submit"}
            </button>
          </div>

        </form>
      </div>
    </div>,
    document.body
  );
}
