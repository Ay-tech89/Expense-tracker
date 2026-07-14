import { Response } from "express";
import { AuthRequest } from "../middleware/auth";
import prisma from "../config/db";

export async function createOrUpdateBudget(req: AuthRequest, res: Response) {
  const { category, limit, period = "MONTHLY", year, month } = req.body;
  const userId = req.userId;

  if (!userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  if (!category || limit === undefined || !year || !month) {
    return res.status(400).json({ error: "Missing required budget fields" });
  }

  try {
    const parsedLimit = parseFloat(limit);
    if (isNaN(parsedLimit) || parsedLimit < 0) {
      return res.status(400).json({ error: "Limit must be a positive number" });
    }

    // Upsert budget
    const budget = await prisma.budget.upsert({
      where: {
        userId_category_year_month: {
          userId,
          category,
          year: parseInt(year),
          month: parseInt(month),
        },
      },
      update: {
        limit: parsedLimit,
        period,
      },
      create: {
        userId,
        category,
        limit: parsedLimit,
        period,
        year: parseInt(year),
        month: parseInt(month),
      },
    });

    return res.status(200).json(budget);
  } catch (error) {
    return res.status(500).json({ error: "Failed to create or update budget" });
  }
}

export async function getBudgets(req: AuthRequest, res: Response) {
  const userId = req.userId;
  if (!userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const { year, month } = req.query;

  if (!year || !month) {
    return res.status(400).json({ error: "Missing year or month parameters" });
  }

  try {
    const targetYear = parseInt(year as string);
    const targetMonth = parseInt(month as string);

    // Get all budgets for the user for this month
    const budgets = await prisma.budget.findMany({
      where: {
        userId,
        year: targetYear,
        month: targetMonth,
      },
    });

    // Compute actual spent for each budget category in this month
    const startOfMonth = new Date(targetYear, targetMonth - 1, 1);
    const endOfMonth = new Date(targetYear, targetMonth, 0, 23, 59, 59, 999);

    const expenses = await prisma.transaction.groupBy({
      by: ["category"],
      where: {
        userId,
        type: "EXPENSE",
        date: {
          gte: startOfMonth,
          lte: endOfMonth,
        },
      },
      _sum: {
        amount: true,
      },
    });

    // Map spend summaries into a dictionary for quick lookup
    const categorySpend: Record<string, number> = {};
    expenses.forEach((item) => {
      categorySpend[item.category] = item._sum.amount || 0;
    });

    // Assemble final response combining budget and current spent
    const budgetsWithSpend = budgets.map((b) => ({
      ...b,
      currentSpent: categorySpend[b.category] || 0,
    }));

    return res.status(200).json(budgetsWithSpend);
  } catch (error) {
    return res.status(500).json({ error: "Failed to fetch budgets" });
  }
}

export async function deleteBudget(req: AuthRequest, res: Response) {
  const { id } = req.params;
  const userId = req.userId;

  if (!userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const existing = await prisma.budget.findUnique({
      where: { id },
    });

    if (!existing || existing.userId !== userId) {
      return res.status(404).json({ error: "Budget not found" });
    }

    await prisma.budget.delete({
      where: { id },
    });

    return res.status(200).json({ message: "Budget deleted successfully" });
  } catch (error) {
    return res.status(500).json({ error: "Failed to delete budget" });
  }
}
