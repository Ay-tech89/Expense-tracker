import { useEffect, useState } from "react";
import { useStore } from "../store/useStore";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Percent,
  Plus,
  ArrowRight,
  PieChart as PieIcon,
  Activity,
  PiggyBank,
  CheckCircle,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Cell,
  Pie,
  Legend,
} from "recharts";
import TransactionModal from "../components/TransactionModal";
import { playClick } from "../utils/sound";
import { Link } from "react-router-dom";

const COLORS = ["#8b5cf6", "#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#ec4899", "#6b7280"];

export default function Dashboard() {
  const {
    summaryStats,
    categoryStats,
    trendStats,
    budgets,
    goals,
    loadAllData,
    theme,
  } = useStore();

  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [range, setRange] = useState<"daily" | "monthly" | "yearly" | "all">("all");

  useEffect(() => {
    loadAllData(range);
  }, [range, loadAllData]);

  // Format currency helper
  const formatVal = (val: number) => {
    return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(val);
  };

  const chartTheme = theme === "dark";

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
            Financial Dashboard
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Overview of your current income, spending habits, and savings goals.
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Range Filter Pills */}
          <div className="flex bg-zinc-100 dark:bg-zinc-800/80 p-1 rounded-lg text-xs font-semibold">
            {(["daily", "monthly", "yearly", "all"] as const).map((r) => (
              <button
                key={r}
                onClick={() => {
                  playClick();
                  setRange(r);
                }}
                className={`px-3 py-1.5 rounded-md transition-all ${
                  range === r
                    ? "bg-white text-brand-650 shadow-sm dark:bg-zinc-900 dark:text-brand-450"
                    : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-350"
                }`}
              >
                {r === "daily" && "Daily"}
                {r === "monthly" && "Monthly"}
                {r === "yearly" && "Yearly"}
                {r === "all" && "Till Date"}
              </button>
            ))}
          </div>

          <button
            onClick={() => {
              playClick();
              setIsTxModalOpen(true);
            }}
            className="inline-flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white px-4 py-2.5 rounded-lg text-xs font-semibold shadow-sm hover:shadow transition-all hover:-translate-y-0.5"
          >
            <Plus className="w-4 h-4" /> Add Transaction
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Total Income */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 rounded-xl hover:shadow-md transition-all">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
                Total Income
              </p>
              <h3 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white mt-2">
                {formatVal(summaryStats.totalIncome)}
              </h3>
            </div>
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 rounded-lg">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="text-[10px] text-zinc-400 dark:text-zinc-500 mt-4">
            Total earnings registered
          </div>
        </div>

        {/* Total Expenses */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 rounded-xl hover:shadow-md transition-all">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
                Total Expenses
              </p>
              <h3 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white mt-2">
                {formatVal(summaryStats.totalExpenses)}
              </h3>
            </div>
            <div className="p-3 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 rounded-lg">
              <TrendingDown className="w-5 h-5" />
            </div>
          </div>
          <div className="text-[10px] text-zinc-400 dark:text-zinc-500 mt-4">
            Total outgoings registered
          </div>
        </div>

        {/* Net Savings */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 rounded-xl hover:shadow-md transition-all">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
                Net Savings
              </p>
              <h3 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white mt-2">
                {formatVal(summaryStats.netSavings)}
              </h3>
            </div>
            <div className="p-3 bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 rounded-lg">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="text-[10px] text-zinc-400 dark:text-zinc-500 mt-4">
            Total income minus expenses
          </div>
        </div>

        {/* Savings Rate */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 rounded-xl hover:shadow-md transition-all">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
                Savings Rate
              </p>
              <h3 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white mt-2">
                {summaryStats.savingsRate}%
              </h3>
            </div>
            <div className="p-3 bg-violet-50 dark:bg-violet-950/20 text-brand-600 dark:text-brand-400 rounded-lg">
              <Percent className="w-5 h-5" />
            </div>
          </div>
          <div className="text-[10px] text-zinc-400 dark:text-zinc-500 mt-4">
            Percentage of income saved
          </div>
        </div>

      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Trend Area Chart (Span 2) */}
        <div className="lg:col-span-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 rounded-xl flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h4 className="font-semibold text-sm text-zinc-800 dark:text-zinc-100 flex items-center gap-2">
              <Activity className="w-4 h-4 text-brand-500" /> Cash Flow Trends
            </h4>
            <span className="text-[10px] bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded text-zinc-500 dark:text-zinc-400">
              Monthly overview
            </span>
          </div>

          <div className="h-72 w-full">
            {trendStats.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendStats} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.01}/>
                    </linearGradient>
                    <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0.01}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={chartTheme ? "#27272a" : "#f4f4f5"} />
                  <XAxis
                    dataKey="month"
                    tick={{ fill: chartTheme ? "#a1a1aa" : "#71717a", fontSize: 10 }}
                    axisLine={{ stroke: chartTheme ? "#3f3f46" : "#e4e4e7" }}
                  />
                  <YAxis
                    tick={{ fill: chartTheme ? "#a1a1aa" : "#71717a", fontSize: 10 }}
                    axisLine={{ stroke: chartTheme ? "#3f3f46" : "#e4e4e7" }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: chartTheme ? "#18181b" : "#ffffff",
                      borderColor: chartTheme ? "#27272a" : "#e4e4e7",
                      color: chartTheme ? "#ffffff" : "#000000",
                      fontSize: "12px",
                      borderRadius: "8px",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="income"
                    name="Income"
                    stroke="#10b981"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorIncome)"
                  />
                  <Area
                    type="monotone"
                    dataKey="expense"
                    name="Expense"
                    stroke="#ef4444"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorExpense)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-zinc-400 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-lg">
                <span className="text-xs">No transaction history found</span>
              </div>
            )}
          </div>
        </div>

        {/* Category Breakdown Pie Chart */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 rounded-xl flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h4 className="font-semibold text-sm text-zinc-800 dark:text-zinc-100 flex items-center gap-2">
              <PieIcon className="w-4 h-4 text-brand-500" /> Category Breakdown
            </h4>
          </div>

          <div className="h-72 w-full flex items-center justify-center relative">
            {categoryStats.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryStats}
                    dataKey="amount"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={4}
                  >
                    {categoryStats.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: any) => formatVal(value)}
                    contentStyle={{
                      backgroundColor: chartTheme ? "#18181b" : "#ffffff",
                      borderColor: chartTheme ? "#27272a" : "#e4e4e7",
                      color: chartTheme ? "#ffffff" : "#000000",
                      fontSize: "12px",
                      borderRadius: "8px",
                    }}
                  />
                  <Legend
                    verticalAlign="bottom"
                    iconSize={10}
                    iconType="circle"
                    formatter={(value) => <span className="text-xs text-zinc-500 dark:text-zinc-400">{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col items-center justify-center h-full w-full text-zinc-400 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-lg">
                <span className="text-xs">No expense breakdown available</span>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Budgets & Goals Quick Widgets */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Active Budgets Widget */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 rounded-xl flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h4 className="font-semibold text-sm text-zinc-800 dark:text-zinc-100 flex items-center gap-2">
              <PiggyBank className="w-4 h-4 text-brand-500" /> Current Month Budgets
            </h4>
            <Link
              to="/budgets"
              onClick={playClick}
              className="text-xs text-brand-600 dark:text-brand-400 font-semibold inline-flex items-center gap-1 hover:underline"
            >
              Manage <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-4 flex-grow">
            {budgets.length > 0 ? (
              budgets.slice(0, 3).map((b) => {
                const spent = b.currentSpent || 0;
                const ratio = Math.min(100, Math.round((spent / b.limit) * 100));
                
                let barColor = "bg-brand-600";
                if (ratio >= 90) barColor = "bg-rose-500";
                else if (ratio >= 75) barColor = "bg-amber-500";

                return (
                  <div key={b.id} className="space-y-2">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-zinc-700 dark:text-zinc-300">{b.category}</span>
                      <span className="text-zinc-500 dark:text-zinc-400">
                        {formatVal(spent)} of {formatVal(b.limit)} ({ratio}%)
                      </span>
                    </div>
                    <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full transition-all duration-500 ${barColor}`} style={{ width: `${ratio}%` }}></div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="flex flex-col items-center justify-center py-10 text-zinc-400 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-lg">
                <span className="text-xs">No active category budgets set</span>
              </div>
            )}
          </div>
        </div>

        {/* Savings Goals Widget */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 rounded-xl flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h4 className="font-semibold text-sm text-zinc-800 dark:text-zinc-100 flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-brand-500" /> Active Savings Goals
            </h4>
            <Link
              to="/goals"
              onClick={playClick}
              className="text-xs text-brand-600 dark:text-brand-400 font-semibold inline-flex items-center gap-1 hover:underline"
            >
              Manage <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-4 flex-grow">
            {goals.length > 0 ? (
              goals.slice(0, 3).map((g) => {
                const ratio = Math.min(100, Math.round((g.currentAmount / g.targetAmount) * 100));

                return (
                  <div key={g.id} className="space-y-2">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-zinc-700 dark:text-zinc-300">{g.name}</span>
                      <span className="text-zinc-500 dark:text-zinc-400">
                        {formatVal(g.currentAmount)} / {formatVal(g.targetAmount)} ({ratio}%)
                      </span>
                    </div>
                    <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 rounded-full transition-all duration-500" style={{ width: `${ratio}%` }}></div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="flex flex-col items-center justify-center py-10 text-zinc-400 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-lg">
                <span className="text-xs">No active savings goals found</span>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Transaction Modal */}
      <TransactionModal isOpen={isTxModalOpen} onClose={() => setIsTxModalOpen(false)} />
    </div>
  );
}
