import { create } from "zustand";
import { User, Transaction, Budget, Goal, StatsSummary, CategoryStat, TrendStat } from "../types";

const API_URL = ((import.meta as any).env.VITE_API_URL || "http://localhost:3002") + "/api";

interface StoreState {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  transactions: Transaction[];
  budgets: Budget[];
  goals: Goal[];
  summaryStats: StatsSummary;
  categoryStats: CategoryStat[];
  trendStats: TrendStat[];
  theme: "light" | "dark";
  toast: { message: string; type: "success" | "error" | "info" } | null;
  isLoading: boolean;
  
  // Auth actions
  login: (email: string, password: string) => Promise<boolean>;
  registerUser: (email: string, password: string, name: string) => Promise<boolean>;
  logout: () => void;
  checkAuth: () => Promise<void>;
  
  // Theme actions
  toggleTheme: () => void;
  setToast: (toast: { message: string; type: "success" | "error" | "info" } | null) => void;
  
  // Sync action
  syncGuestData: () => Promise<void>;
  
  // Data loaders
  loadAllData: (range?: "daily" | "monthly" | "yearly" | "all") => Promise<void>;
  fetchTransactions: (params?: any) => Promise<{ totalPages: number; total: number }>;
  fetchStats: (range?: "daily" | "monthly" | "yearly" | "all") => Promise<void>;
  fetchBudgets: (year: number, month: number) => Promise<void>;
  fetchGoals: () => Promise<void>;

  // Data mutations
  addTransaction: (tx: Omit<Transaction, "id">) => Promise<void>;
  editTransaction: (id: string, tx: Partial<Transaction>) => Promise<void>;
  removeTransaction: (id: string) => Promise<void>;
  addOrUpdateBudget: (budget: Omit<Budget, "id" | "currentSpent">) => Promise<void>;
  removeBudget: (id: string) => Promise<void>;
  addGoal: (goal: Omit<Goal, "id" | "currentAmount" | "isCompleted">) => Promise<void>;
  editGoal: (id: string, goal: Partial<Goal>) => Promise<void>;
  removeGoal: (id: string) => Promise<void>;
  depositToGoal: (id: string, amount: number) => Promise<void>;
}

// Helpers for localStorage guest data
const GUEST_TX_KEY = "exp_tracker_guest_txs";
const GUEST_BUDGET_KEY = "exp_tracker_guest_budgets";
const GUEST_GOAL_KEY = "exp_tracker_guest_goals";

function getLocalData<T>(key: string, fallback: T): T {
  const data = localStorage.getItem(key);
  if (!data) return fallback;
  try {
    return JSON.parse(data);
  } catch {
    return fallback;
  }
}

function setLocalData<T>(key: string, data: T) {
  localStorage.setItem(key, JSON.stringify(data));
}

export const useStore = create<StoreState>((set, get) => ({
  token: localStorage.getItem("exp_tracker_token"),
  user: null,
  isAuthenticated: false,
  transactions: [],
  budgets: [],
  goals: [],
  summaryStats: { totalIncome: 0, totalExpenses: 0, netSavings: 0, savingsRate: 0 },
  categoryStats: [],
  trendStats: [],
  theme: (localStorage.getItem("exp_tracker_theme") as "light" | "dark") || "light",
  toast: null,
  isLoading: false,

  setToast: (toast) => set({ toast }),

  toggleTheme: () => {
    const nextTheme = get().theme === "light" ? "dark" : "light";
    localStorage.setItem("exp_tracker_theme", nextTheme);
    if (nextTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    set({ theme: nextTheme });
  },

  // Auth actions
  login: async (email, password) => {
    set({ isLoading: true });
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed");

      localStorage.setItem("exp_tracker_token", data.token);
      set({ token: data.token, user: data.user, isAuthenticated: true });
      
      // Auto-sync guest data to cloud
      await get().syncGuestData();
      await get().loadAllData();
      
      set({ toast: { message: `Welcome back, ${data.user.name}!`, type: "success" } });
      return true;
    } catch (err: any) {
      set({ toast: { message: err.message, type: "error" } });
      return false;
    } finally {
      set({ isLoading: false });
    }
  },

  registerUser: async (email, password, name) => {
    set({ isLoading: true });
    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, name }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Registration failed");

      localStorage.setItem("exp_tracker_token", data.token);
      set({ token: data.token, user: data.user, isAuthenticated: true });

      // Auto-sync guest data to cloud
      await get().syncGuestData();
      await get().loadAllData();

      set({ toast: { message: `Welcome, ${data.user.name}! Your account is ready.`, type: "success" } });
      return true;
    } catch (err: any) {
      set({ toast: { message: err.message, type: "error" } });
      return false;
    } finally {
      set({ isLoading: false });
    }
  },

  logout: () => {
    localStorage.removeItem("exp_tracker_token");
    set({
      token: null,
      user: null,
      isAuthenticated: false,
      transactions: [],
      budgets: [],
      goals: [],
      summaryStats: { totalIncome: 0, totalExpenses: 0, netSavings: 0, savingsRate: 0 },
      categoryStats: [],
      trendStats: [],
      toast: { message: "Logged out successfully.", type: "info" },
    });
    // Load local guest storage data upon logging out
    get().loadAllData();
  },

  checkAuth: async () => {
    const { token } = get();
    if (!token) {
      // Not logged in, so load guest mode data
      get().loadAllData();
      return;
    }
    try {
      const res = await fetch(`${API_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        set({ user: data.user, isAuthenticated: true });
        await get().loadAllData();
      } else {
        // Token expired/invalid
        localStorage.removeItem("exp_tracker_token");
        set({ token: null, isAuthenticated: false });
        get().loadAllData();
      }
    } catch {
      // Server down, keep guest mode or local data
      get().loadAllData();
    }
  },

  syncGuestData: async () => {
    const { token } = get();
    if (!token) return;

    const transactions = getLocalData<Transaction[]>(GUEST_TX_KEY, []);
    const budgets = getLocalData<Budget[]>(GUEST_BUDGET_KEY, []);
    const goals = getLocalData<Goal[]>(GUEST_GOAL_KEY, []);

    if (transactions.length === 0 && budgets.length === 0 && goals.length === 0) {
      return; // Nothing to sync
    }

    try {
      const res = await fetch(`${API_URL}/sync`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ transactions, budgets, goals }),
      });
      if (res.ok) {
        // Clear guest storage on successful sync
        localStorage.removeItem(GUEST_TX_KEY);
        localStorage.removeItem(GUEST_BUDGET_KEY);
        localStorage.removeItem(GUEST_GOAL_KEY);
        set({ toast: { message: "Guest data successfully synchronized to your account!", type: "success" } });
      }
    } catch {
      // Sync failed silently, keep data in guest storage
    }
  },

  loadAllData: async (range = "all") => {
    const now = new Date();
    await Promise.all([
      get().fetchTransactions(),
      get().fetchBudgets(now.getFullYear(), now.getMonth() + 1),
      get().fetchGoals(),
      get().fetchStats(range),
    ]);
  },

  fetchTransactions: async (params = {}) => {
    const { isAuthenticated, token } = get();
    const page = params.page || 1;
    const limit = params.limit || 10;

    if (!isAuthenticated) {
      // GUEST MODE: paginate and filter locally
      let txs = getLocalData<Transaction[]>(GUEST_TX_KEY, []);

      // Search filter
      if (params.search) {
        const s = params.search.toLowerCase();
        txs = txs.filter((t) => t.description.toLowerCase().includes(s) || (t.tags && t.tags.toLowerCase().includes(s)));
      }
      // Category filter
      if (params.category) {
        txs = txs.filter((t) => t.category === params.category);
      }
      // Type filter
      if (params.type) {
        txs = txs.filter((t) => t.type === params.type);
      }
      // Sort
      txs.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

      const total = txs.length;
      const skip = (page - 1) * limit;
      const paginated = txs.slice(skip, skip + limit);

      set({ transactions: paginated });
      return { total, totalPages: Math.ceil(total / limit) };
    }

    // SERVER MODE
    try {
      const queryParams = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        sortBy: "date",
        sortOrder: "desc",
      });
      if (params.search) queryParams.append("search", params.search);
      if (params.category) queryParams.append("category", params.category);
      if (params.type) queryParams.append("type", params.type);

      const res = await fetch(`${API_URL}/transactions?${queryParams}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        set({ transactions: data.transactions });
        return data.pagination;
      }
      throw new Error();
    } catch {
      return { total: 0, totalPages: 0 };
    }
  },

  fetchStats: async (range = "all") => {
    const { isAuthenticated, token } = get();

    if (!isAuthenticated) {
      // GUEST MODE: Compute stats locally from all transactions
      let allTxs = getLocalData<Transaction[]>(GUEST_TX_KEY, []);

      // Filter by date range
      const now = new Date();
      if (range === "daily") {
        const todayStr = now.toISOString().split("T")[0];
        allTxs = allTxs.filter((t) => t.date.split("T")[0] === todayStr);
      } else if (range === "monthly") {
        const curMonth = now.getMonth();
        const curYear = now.getFullYear();
        allTxs = allTxs.filter((t) => {
          const d = new Date(t.date);
          return d.getMonth() === curMonth && d.getFullYear() === curYear;
        });
      } else if (range === "yearly") {
        const curYear = now.getFullYear();
        allTxs = allTxs.filter((t) => new Date(t.date).getFullYear() === curYear);
      }

      let totalIncome = 0;
      let totalExpenses = 0;
      const categoryMap: Record<string, number> = {};
      const trendMap: Record<string, { income: number; expense: number; month: string }> = {};

      allTxs.forEach((t) => {
        const amt = t.amount;
        if (t.type === "INCOME") {
          totalIncome += amt;
        } else {
          totalExpenses += amt;
          categoryMap[t.category] = (categoryMap[t.category] || 0) + amt;
        }

        const dateObj = new Date(t.date);
        const key = `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, "0")}`;
        if (!trendMap[key]) {
          const label = dateObj.toLocaleString("default", { month: "short", year: "numeric" });
          trendMap[key] = { month: label, income: 0, expense: 0 };
        }
        if (t.type === "INCOME") {
          trendMap[key].income += amt;
        } else {
          trendMap[key].expense += amt;
        }
      });

      const netSavings = totalIncome - totalExpenses;
      const savingsRate = totalIncome > 0 ? (netSavings / totalIncome) * 100 : 0;

      const categoryStats = Object.keys(categoryMap).map((cat) => ({
        category: cat,
        amount: categoryMap[cat],
      }));

      const trendStats = Object.keys(trendMap)
        .sort()
        .map((k) => trendMap[k]);

      set({
        summaryStats: { totalIncome, totalExpenses, netSavings, savingsRate: parseFloat(savingsRate.toFixed(2)) },
        categoryStats,
        trendStats,
      });
      return;
    }

    // SERVER MODE
    try {
      const rangeParam = range ? `?range=${range}` : "";
      const [sumRes, catRes, trendRes] = await Promise.all([
        fetch(`${API_URL}/transactions/stats/summary${rangeParam}`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API_URL}/transactions/stats/categories${rangeParam}`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API_URL}/transactions/stats/trends${rangeParam}`, { headers: { Authorization: `Bearer ${token}` } }),
      ]);

      if (sumRes.ok && catRes.ok && trendRes.ok) {
        set({
          summaryStats: await sumRes.json(),
          categoryStats: await catRes.json(),
          trendStats: await trendRes.json(),
        });
      }
    } catch {
      // Fail silently
    }
  },

  fetchBudgets: async (year, month) => {
    const { isAuthenticated, token } = get();

    if (!isAuthenticated) {
      // GUEST MODE: Fetch local budgets, calculate spend
      const budgets = getLocalData<Budget[]>(GUEST_BUDGET_KEY, []).filter(
        (b) => b.year === year && b.month === month
      );
      const allTxs = getLocalData<Transaction[]>(GUEST_TX_KEY, []);

      // Calculate category spend for this specific month
      const categorySpent: Record<string, number> = {};
      allTxs.forEach((t) => {
        const d = new Date(t.date);
        if (t.type === "EXPENSE" && d.getFullYear() === year && d.getMonth() + 1 === month) {
          categorySpent[t.category] = (categorySpent[t.category] || 0) + t.amount;
        }
      });

      const budgetsWithSpent = budgets.map((b) => ({
        ...b,
        currentSpent: categorySpent[b.category] || 0,
      }));

      set({ budgets: budgetsWithSpent });
      return;
    }

    // SERVER MODE
    try {
      const res = await fetch(`${API_URL}/budgets?year=${year}&month=${month}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        set({ budgets: data });
      }
    } catch {
      // Fail
    }
  },

  fetchGoals: async () => {
    const { isAuthenticated, token } = get();

    if (!isAuthenticated) {
      const goals = getLocalData<Goal[]>(GUEST_GOAL_KEY, []);
      set({ goals });
      return;
    }

    // SERVER MODE
    try {
      const res = await fetch(`${API_URL}/goals`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        set({ goals: data });
      }
    } catch {
      // Fail
    }
  },

  // Mutations
  addTransaction: async (tx) => {
    const { isAuthenticated, token } = get();

    if (!isAuthenticated) {
      // GUEST MODE
      const txs = getLocalData<Transaction[]>(GUEST_TX_KEY, []);
      const newTx: Transaction = {
        ...tx,
        id: crypto.randomUUID(),
      };
      setLocalData(GUEST_TX_KEY, [newTx, ...txs]);
      await get().loadAllData();
      return;
    }

    // SERVER MODE
    try {
      const res = await fetch(`${API_URL}/transactions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(tx),
      });
      if (res.ok) {
        await get().loadAllData();
      } else {
        const err = await res.json();
        throw new Error(err.error);
      }
    } catch (err: any) {
      set({ toast: { message: err.message || "Failed to add transaction", type: "error" } });
    }
  },

  editTransaction: async (id, tx) => {
    const { isAuthenticated, token } = get();

    if (!isAuthenticated) {
      // GUEST MODE
      const txs = getLocalData<Transaction[]>(GUEST_TX_KEY, []);
      const updated = txs.map((t) => (t.id === id ? { ...t, ...tx } as Transaction : t));
      setLocalData(GUEST_TX_KEY, updated);
      await get().loadAllData();
      return;
    }

    // SERVER MODE
    try {
      const res = await fetch(`${API_URL}/transactions/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(tx),
      });
      if (res.ok) {
        await get().loadAllData();
      } else {
        const err = await res.json();
        throw new Error(err.error);
      }
    } catch (err: any) {
      set({ toast: { message: err.message || "Failed to update transaction", type: "error" } });
    }
  },

  removeTransaction: async (id) => {
    const { isAuthenticated, token } = get();

    if (!isAuthenticated) {
      // GUEST MODE
      const txs = getLocalData<Transaction[]>(GUEST_TX_KEY, []);
      const filtered = txs.filter((t) => t.id !== id);
      setLocalData(GUEST_TX_KEY, filtered);
      await get().loadAllData();
      return;
    }

    // SERVER MODE
    try {
      const res = await fetch(`${API_URL}/transactions/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        await get().loadAllData();
      } else {
        const err = await res.json();
        throw new Error(err.error);
      }
    } catch (err: any) {
      set({ toast: { message: err.message || "Failed to delete transaction", type: "error" } });
    }
  },

  addOrUpdateBudget: async (budget) => {
    const { isAuthenticated, token } = get();

    if (!isAuthenticated) {
      // GUEST MODE
      const budgets = getLocalData<Budget[]>(GUEST_BUDGET_KEY, []);
      const idx = budgets.findIndex(
        (b) => b.category === budget.category && b.year === budget.year && b.month === budget.month
      );

      if (idx !== -1) {
        budgets[idx].limit = budget.limit;
      } else {
        budgets.push({
          ...budget,
          id: crypto.randomUUID(),
        });
      }
      setLocalData(GUEST_BUDGET_KEY, budgets);
      const now = new Date();
      await get().fetchBudgets(now.getFullYear(), now.getMonth() + 1);
      return;
    }

    // SERVER MODE
    try {
      const res = await fetch(`${API_URL}/budgets`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(budget),
      });
      if (res.ok) {
        const now = new Date();
        await get().fetchBudgets(now.getFullYear(), now.getMonth() + 1);
      } else {
        const err = await res.json();
        throw new Error(err.error);
      }
    } catch (err: any) {
      set({ toast: { message: err.message || "Failed to save budget", type: "error" } });
    }
  },

  removeBudget: async (id) => {
    const { isAuthenticated, token } = get();

    if (!isAuthenticated) {
      const budgets = getLocalData<Budget[]>(GUEST_BUDGET_KEY, []);
      const filtered = budgets.filter((b) => b.id !== id);
      setLocalData(GUEST_BUDGET_KEY, filtered);
      const now = new Date();
      await get().fetchBudgets(now.getFullYear(), now.getMonth() + 1);
      return;
    }

    // SERVER MODE
    try {
      const res = await fetch(`${API_URL}/budgets/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const now = new Date();
        await get().fetchBudgets(now.getFullYear(), now.getMonth() + 1);
      } else {
        const err = await res.json();
        throw new Error(err.error);
      }
    } catch (err: any) {
      set({ toast: { message: err.message || "Failed to delete budget", type: "error" } });
    }
  },

  addGoal: async (goal) => {
    const { isAuthenticated, token } = get();

    if (!isAuthenticated) {
      const goals = getLocalData<Goal[]>(GUEST_GOAL_KEY, []);
      const newGoal: Goal = {
        ...goal,
        id: crypto.randomUUID(),
        currentAmount: 0,
        isCompleted: false,
      };
      setLocalData(GUEST_GOAL_KEY, [...goals, newGoal]);
      await get().fetchGoals();
      return;
    }

    // SERVER MODE
    try {
      const res = await fetch(`${API_URL}/goals`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(goal),
      });
      if (res.ok) {
        await get().fetchGoals();
      } else {
        const err = await res.json();
        throw new Error(err.error);
      }
    } catch (err: any) {
      set({ toast: { message: err.message || "Failed to add goal", type: "error" } });
    }
  },

  editGoal: async (id, goal) => {
    const { isAuthenticated, token } = get();

    if (!isAuthenticated) {
      const goals = getLocalData<Goal[]>(GUEST_GOAL_KEY, []);
      const updated = goals.map((g) => {
        if (g.id === id) {
          const merged = { ...g, ...goal };
          merged.isCompleted = merged.currentAmount >= merged.targetAmount;
          return merged;
        }
        return g;
      });
      setLocalData(GUEST_GOAL_KEY, updated);
      await get().fetchGoals();
      return;
    }

    // SERVER MODE
    try {
      const res = await fetch(`${API_URL}/goals/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(goal),
      });
      if (res.ok) {
        await get().fetchGoals();
      } else {
        const err = await res.json();
        throw new Error(err.error);
      }
    } catch (err: any) {
      set({ toast: { message: err.message || "Failed to update goal", type: "error" } });
    }
  },

  removeGoal: async (id) => {
    const { isAuthenticated, token } = get();

    if (!isAuthenticated) {
      const goals = getLocalData<Goal[]>(GUEST_GOAL_KEY, []);
      const filtered = goals.filter((g) => g.id !== id);
      setLocalData(GUEST_GOAL_KEY, filtered);
      await get().fetchGoals();
      return;
    }

    // SERVER MODE
    try {
      const res = await fetch(`${API_URL}/goals/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        await get().fetchGoals();
      } else {
        const err = await res.json();
        throw new Error(err.error);
      }
    } catch (err: any) {
      set({ toast: { message: err.message || "Failed to delete goal", type: "error" } });
    }
  },

  depositToGoal: async (id, amount) => {
    const { isAuthenticated, token } = get();

    if (!isAuthenticated) {
      const goals = getLocalData<Goal[]>(GUEST_GOAL_KEY, []);
      const updated = goals.map((g) => {
        if (g.id === id) {
          const newAmt = Math.max(0, g.currentAmount + amount);
          return {
            ...g,
            currentAmount: newAmt,
            isCompleted: newAmt >= g.targetAmount,
          };
        }
        return g;
      });
      setLocalData(GUEST_GOAL_KEY, updated);
      await get().fetchGoals();
      return;
    }

    // SERVER MODE
    try {
      const res = await fetch(`${API_URL}/goals/${id}/deposit`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ amount }),
      });
      if (res.ok) {
        await get().fetchGoals();
      } else {
        const err = await res.json();
        throw new Error(err.error);
      }
    } catch (err: any) {
      set({ toast: { message: err.message || "Failed to deposit", type: "error" } });
    }
  },
}));
