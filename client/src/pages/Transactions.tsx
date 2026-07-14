import { useEffect, useState, useRef } from "react";
import { useStore } from "../store/useStore";
import {
  Search,
  Plus,
  ArrowUpDown,
  Edit2,
  Trash2,
  Download,
  Upload,
  ArrowLeft,
  ArrowRight,
  Filter,
} from "lucide-react";
import TransactionModal from "../components/TransactionModal";
import { convertToCSV, parseCSV } from "../utils/csv";
import { playClick, playSuccess, playWarning } from "../utils/sound";
import { Transaction } from "../types";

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

export default function Transactions() {
  const {
    transactions,
    fetchTransactions,
    removeTransaction,
    addTransaction,
    setToast,
  } = useStore();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [txToEdit, setTxToEdit] = useState<Transaction | undefined>(undefined);
  
  // Search & filter states
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [type, setType] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadTransactions = async () => {
    const res = await fetchTransactions({
      page,
      limit: 10,
      search,
      category,
      type,
    });
    if (res) {
      setTotalPages(res.totalPages || 1);
      setTotalCount(res.total || 0);
    }
  };

  useEffect(() => {
    loadTransactions();
  }, [page, category, type]);

  // Handle search with local delay or manual click
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    playClick();
    setPage(1);
    loadTransactions();
  };

  const handleClearFilters = () => {
    playClick();
    setSearch("");
    setCategory("");
    setType("");
    setPage(1);
  };

  const handleEdit = (tx: Transaction) => {
    playClick();
    setTxToEdit(tx);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    playClick();
    if (confirm("Are you sure you want to delete this transaction?")) {
      await removeTransaction(id);
      setToast({ message: "Transaction deleted successfully.", type: "info" });
    }
  };

  const handleExport = () => {
    playClick();
    if (transactions.length === 0) {
      setToast({ message: "No transactions to export.", type: "error" });
      return;
    }
    const csvContent = convertToCSV(transactions);
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Transactions_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    playSuccess();
  };

  const handleImportClick = () => {
    playClick();
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const text = event.target?.result as string;
      try {
        const parsed = parseCSV(text);
        if (parsed.length === 0) {
          setToast({ message: "No valid transactions found in CSV.", type: "error" });
          playWarning();
          return;
        }

        // Bulk insert one by one (or using bulk endpoints if client is connected)
        for (const tx of parsed) {
          await addTransaction(tx);
        }

        setToast({ message: `Successfully imported ${parsed.length} transactions!`, type: "success" });
        playSuccess();
        loadTransactions();
      } catch (err) {
        setToast({ message: "Failed to parse CSV file.", type: "error" });
        playWarning();
      }
    };
    reader.readAsText(file);
    e.target.value = ""; // Reset
  };

  const formatDate = (isoString: string) => {
    return new Date(isoString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(val);
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12 text-zinc-900 dark:text-zinc-50">
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
            Transactions Log
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Browse, filter, and audit all your income and expenses.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Export */}
          <button
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-lg transition-colors"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
          
          {/* Import */}
          <button
            onClick={handleImportClick}
            className="inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-lg transition-colors"
          >
            <Upload className="w-4 h-4" /> Import CSV
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".csv"
            className="hidden"
          />

          {/* Add */}
          <button
            onClick={() => {
              playClick();
              setTxToEdit(undefined);
              setIsModalOpen(true);
            }}
            className="inline-flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-lg text-xs font-semibold shadow transition-colors"
          >
            <Plus className="w-4 h-4" /> New
          </button>
        </div>
      </div>

      {/* Filters Dashboard */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 rounded-xl shadow-sm">
        <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row gap-3">
          
          {/* Search Input */}
          <div className="relative flex-grow">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <input
              type="text"
              placeholder="Search description, tags..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full text-sm pl-10 pr-4 py-2 border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/20 rounded-lg focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:focus:ring-brand-950/30 transition-all text-zinc-900 dark:text-zinc-150"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {/* Category Dropdown */}
            <select
              value={category}
              onChange={(e) => {
                playClick();
                setCategory(e.target.value);
                setPage(1);
              }}
              className="text-sm px-3.5 py-2 border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/20 rounded-lg focus:outline-none focus:border-brand-500 transition-all text-zinc-700 dark:text-zinc-300"
            >
              <option value="">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            {/* Type Dropdown */}
            <select
              value={type}
              onChange={(e) => {
                playClick();
                setType(e.target.value);
                setPage(1);
              }}
              className="text-sm px-3.5 py-2 border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/20 rounded-lg focus:outline-none focus:border-brand-500 transition-all text-zinc-700 dark:text-zinc-300"
            >
              <option value="">All Types</option>
              <option value="INCOME">Income</option>
              <option value="EXPENSE">Expense</option>
            </select>

            {/* Search Trigger */}
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-850 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 font-semibold px-4 py-2 rounded-lg text-xs transition-colors"
            >
              <Filter className="w-3.5 h-3.5" /> Apply
            </button>

            {/* Clear Trigger */}
            <button
              type="button"
              onClick={handleClearFilters}
              className="text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 text-xs font-semibold"
            >
              Clear Filters
            </button>
          </div>

        </form>
      </div>

      {/* Table Section */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Description</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Payment Method</th>
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4 text-right">Amount</th>
                <th className="px-6 py-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800 text-sm">
              {transactions.length > 0 ? (
                transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-805/10 transition-colors">
                    <td className="px-6 py-4 font-medium text-xs whitespace-nowrap text-zinc-500">
                      {formatDate(tx.date)}
                    </td>
                    <td className="px-6 py-4 font-semibold text-zinc-850 dark:text-zinc-100">
                      <div>
                        {tx.description}
                        {tx.tags && (
                          <div className="flex gap-1 mt-1">
                            {tx.tags.split(",").map((tag) => (
                              <span
                                key={tag}
                                className="inline-block bg-brand-50 text-brand-600 dark:bg-brand-950/20 dark:text-brand-400 text-[10px] px-1.5 py-0.5 rounded font-mono"
                              >
                                #{tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs font-medium text-zinc-600 dark:text-zinc-400">
                      {tx.category}
                    </td>
                    <td className="px-6 py-4 text-xs font-mono text-zinc-500">
                      {tx.paymentMethod.replace("_", " ")}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold ${
                          tx.type === "INCOME"
                            ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400"
                            : "bg-rose-50 text-rose-700 dark:bg-rose-950/20 dark:text-rose-400"
                        }`}
                      >
                        {tx.type}
                      </span>
                    </td>
                    <td
                      className={`px-6 py-4 text-right font-bold font-mono ${
                        tx.type === "INCOME" ? "text-emerald-600" : "text-rose-600"
                      }`}
                    >
                      {tx.type === "INCOME" ? "+" : "-"}
                      {formatCurrency(tx.amount)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex justify-center gap-1">
                        <button
                          onClick={() => handleEdit(tx)}
                          className="p-1.5 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 hover:text-zinc-850 dark:hover:text-zinc-200 transition-colors"
                          aria-label="Edit"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(tx.id)}
                          className="p-1.5 rounded hover:bg-rose-50 dark:hover:bg-rose-950/20 text-zinc-500 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
                          aria-label="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-zinc-400 dark:text-zinc-600">
                    No transactions registered matching the current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Section */}
        {totalCount > 10 && (
          <div className="flex justify-between items-center px-6 py-4 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50">
            <span className="text-xs text-zinc-500">
              Showing page {page} of {totalPages} ({totalCount} total transactions)
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => {
                  playClick();
                  setPage((p) => Math.max(1, p - 1));
                }}
                disabled={page === 1}
                className="p-1 rounded border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors disabled:opacity-50"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => {
                  playClick();
                  setPage((p) => Math.min(totalPages, p + 1));
                }}
                disabled={page === totalPages}
                className="p-1 rounded border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors disabled:opacity-50"
              >
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Edit/Add Modals */}
      <TransactionModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          loadTransactions();
        }}
        transactionToEdit={txToEdit}
      />
    </div>
  );
}
