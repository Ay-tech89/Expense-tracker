import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { X, Loader2 } from "lucide-react";
import { Transaction } from "../types";
import { useStore } from "../store/useStore";
import { playClick } from "../utils/sound";

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  transactionToEdit?: Transaction;
}

const CATEGORIES = [
  "Food",
  "Housing",
  "Utilities",
  "Transport",
  "Entertainment",
  "Health",
  "Salary",
  "Freelance",
  "Investment",
  "Other",
];

const PAYMENT_METHODS = [
  { value: "CASH", label: "Cash" },
  { value: "CREDIT_CARD", label: "Credit Card" },
  { value: "DEBIT_CARD", label: "Debit Card" },
  { value: "BANK_TRANSFER", label: "Bank Transfer" },
];

export default function TransactionModal({ isOpen, onClose, transactionToEdit }: TransactionModalProps) {
  const { addTransaction, editTransaction, isLoading, setToast } = useStore();

  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
  const [type, setType] = useState<"INCOME" | "EXPENSE">("EXPENSE");
  const [date, setDate] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<any>("CASH");
  const [tags, setTags] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (transactionToEdit) {
      setDescription(transactionToEdit.description);
      setAmount(String(transactionToEdit.amount));
      setCategory(transactionToEdit.category);
      setType(transactionToEdit.type);
      setDate(transactionToEdit.date.split("T")[0]);
      setPaymentMethod(transactionToEdit.paymentMethod);
      setTags(transactionToEdit.tags || "");
    } else {
      setDescription("");
      setAmount("");
      setCategory("Food");
      setType("EXPENSE");
      setDate(new Date().toISOString().split("T")[0]);
      setPaymentMethod("CASH");
      setTags("");
    }
    setErrors({});
  }, [transactionToEdit, isOpen]);

  if (!isOpen) return null;

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!description.trim()) newErrors.description = "Description is required";
    if (!amount) {
      newErrors.amount = "Amount is required";
    } else {
      const parsed = parseFloat(amount);
      if (isNaN(parsed) || parsed <= 0) {
        newErrors.amount = "Amount must be a positive number";
      }
    }
    if (!date) newErrors.date = "Date is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    playClick();

    if (!validate()) return;

    const payload = {
      description: description.trim(),
      amount: parseFloat(amount),
      category,
      type,
      date: new Date(date).toISOString(),
      paymentMethod,
      tags: tags
        .split(",")
        .map((t) => t.trim())
        .filter((t) => t.length > 0)
        .join(","),
    };

    if (transactionToEdit) {
      await editTransaction(transactionToEdit.id, payload);
      setToast({ message: "Transaction updated successfully!", type: "success" });
    } else {
      await addTransaction(payload);
      setToast({ message: "Transaction added successfully!", type: "success" });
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
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 w-full max-w-md rounded-xl shadow-xl overflow-hidden animate-fade-in text-zinc-900 dark:text-zinc-50">
        
        {/* Modal Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50">
          <h3 className="font-semibold text-base">
            {transactionToEdit ? "Edit Transaction" : "Add Transaction"}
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          {/* Type Toggle */}
          <div className="grid grid-cols-2 gap-2 bg-zinc-100 dark:bg-zinc-800/50 p-1 rounded-lg">
            <button
              type="button"
              onClick={() => {
                playClick();
                setType("EXPENSE");
              }}
              className={`py-1.5 text-xs font-semibold rounded-md transition-colors ${
                type === "EXPENSE"
                  ? "bg-white text-rose-600 shadow-sm dark:bg-zinc-900 dark:text-rose-400"
                  : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300"
              }`}
            >
              Expense
            </button>
            <button
              type="button"
              onClick={() => {
                playClick();
                setType("INCOME");
              }}
              className={`py-1.5 text-xs font-semibold rounded-md transition-colors ${
                type === "INCOME"
                  ? "bg-white text-emerald-600 shadow-sm dark:bg-zinc-900 dark:text-emerald-400"
                  : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300"
              }`}
            >
              Income
            </button>
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
              Description
            </label>
            <input
              type="text"
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Weekly Grocery Run"
              className={`w-full text-sm px-3.5 py-2.5 rounded-lg border bg-zinc-50/50 dark:bg-zinc-950/20 focus:outline-none focus:ring-2 transition-all ${
                errors.description
                  ? "border-rose-300 focus:ring-rose-200 dark:border-rose-900/50"
                  : "border-zinc-200 dark:border-zinc-800 focus:border-brand-500 focus:ring-brand-100 dark:focus:ring-brand-950/30"
              }`}
            />
            {errors.description && (
              <span className="text-xs text-rose-600 dark:text-rose-400 mt-1 block">
                {errors.description}
              </span>
            )}
          </div>

          {/* Amount */}
          <div>
            <label htmlFor="amount" className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
              Amount
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-zinc-400 font-medium">₹</span>
              <input
                type="number"
                id="amount"
                step="0.01"
                min="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className={`w-full text-sm pl-8 pr-3.5 py-2.5 rounded-lg border bg-zinc-50/50 dark:bg-zinc-950/20 focus:outline-none focus:ring-2 transition-all ${
                  errors.amount
                    ? "border-rose-300 focus:ring-rose-200 dark:border-rose-900/50"
                    : "border-zinc-200 dark:border-zinc-800 focus:border-brand-500 focus:ring-brand-100 dark:focus:ring-brand-950/30"
                }`}
              />
            </div>
            {errors.amount && (
              <span className="text-xs text-rose-600 dark:text-rose-400 mt-1 block">
                {errors.amount}
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Category */}
            <div>
              <label htmlFor="category" className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
                Category
              </label>
              <select
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full text-sm px-3 py-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/20 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:focus:ring-brand-950/30 transition-all"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Date */}
            <div>
              <label htmlFor="date" className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
                Date
              </label>
              <input
                type="date"
                id="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={`w-full text-sm px-3.5 py-2 rounded-lg border bg-zinc-50/50 dark:bg-zinc-950/20 focus:outline-none focus:ring-2 transition-all ${
                  errors.date
                    ? "border-rose-300 focus:ring-rose-200 dark:border-rose-900/50"
                    : "border-zinc-200 dark:border-zinc-800 focus:border-brand-500 focus:ring-brand-100 dark:focus:ring-brand-950/30"
                }`}
              />
              {errors.date && (
                <span className="text-xs text-rose-600 dark:text-rose-400 mt-1 block">
                  {errors.date}
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Payment Method */}
            <div>
              <label htmlFor="paymentMethod" className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
                Payment Method
              </label>
              <select
                id="paymentMethod"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as any)}
                className="w-full text-sm px-3 py-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/20 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:focus:ring-brand-950/30 transition-all"
              >
                {PAYMENT_METHODS.map((pm) => (
                  <option key={pm.value} value={pm.value}>
                    {pm.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Tags */}
            <div>
              <label htmlFor="tags" className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
                Tags
              </label>
              <input
                type="text"
                id="tags"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="e.g. food, trip"
                className="w-full text-sm px-3.5 py-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/20 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:focus:ring-brand-950/30 transition-all"
              />
            </div>
          </div>

          {/* Form Actions */}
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
              {transactionToEdit ? "Save Changes" : "Add Transaction"}
            </button>
          </div>

        </form>
      </div>
    </div>,
    document.body
  );
}
