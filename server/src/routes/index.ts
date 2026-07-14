import { Router } from "express";
import { register, login, getMe } from "../controllers/auth";
import {
  createTransaction,
  getTransactions,
  updateTransaction,
  deleteTransaction,
  getSummaryStats,
  getCategoryStats,
  getTrendStats,
} from "../controllers/transactions";
import { createOrUpdateBudget, getBudgets, deleteBudget } from "../controllers/budgets";
import {
  createGoal,
  getGoals,
  updateGoal,
  deleteGoal,
  depositToGoal,
} from "../controllers/goals";
import { syncData } from "../controllers/sync";
import { authenticate } from "../middleware/auth";

const router = Router();

// Auth Routes
router.post("/auth/register", register);
router.post("/auth/login", login);
router.get("/auth/me", authenticate, getMe);

// Transaction Routes
router.post("/transactions", authenticate, createTransaction);
router.get("/transactions", authenticate, getTransactions);
router.put("/transactions/:id", authenticate, updateTransaction);
router.delete("/transactions/:id", authenticate, deleteTransaction);
router.get("/transactions/stats/summary", authenticate, getSummaryStats);
router.get("/transactions/stats/categories", authenticate, getCategoryStats);
router.get("/transactions/stats/trends", authenticate, getTrendStats);

// Budget Routes
router.post("/budgets", authenticate, createOrUpdateBudget);
router.get("/budgets", authenticate, getBudgets);
router.delete("/budgets/:id", authenticate, deleteBudget);

// Goal Routes
router.post("/goals", authenticate, createGoal);
router.get("/goals", authenticate, getGoals);
router.put("/goals/:id", authenticate, updateGoal);
router.delete("/goals/:id", authenticate, deleteGoal);
router.put("/goals/:id/deposit", authenticate, depositToGoal);

// Bulk Sync Route
router.post("/sync", authenticate, syncData);

export default router;
