import { Response } from "express";
import { AuthRequest } from "../middleware/auth";
import prisma from "../config/db";

export async function syncData(req: AuthRequest, res: Response) {
  const userId = req.userId;
  if (!userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const { transactions = [], budgets = [], goals = [] } = req.body;

  try {
    // 1. Sync Transactions
    if (transactions.length > 0) {
      await prisma.transaction.createMany({
        data: transactions.map((t: any) => ({
          description: t.description,
          amount: parseFloat(t.amount),
          category: t.category,
          type: t.type,
          date: new Date(t.date),
          paymentMethod: t.paymentMethod || "CASH",
          tags: t.tags || "",
          userId,
        })),
      });
    }

    // 2. Sync Budgets
    for (const b of budgets) {
      await prisma.budget.upsert({
        where: {
          userId_category_year_month: {
            userId,
            category: b.category,
            year: parseInt(b.year),
            month: parseInt(b.month),
          },
        },
        update: {
          limit: parseFloat(b.limit),
          period: b.period || "MONTHLY",
        },
        create: {
          userId,
          category: b.category,
          limit: parseFloat(b.limit),
          period: b.period || "MONTHLY",
          year: parseInt(b.year),
          month: parseInt(b.month),
        },
      });
    }

    // 3. Sync Goals
    if (goals.length > 0) {
      await prisma.goal.createMany({
        data: goals.map((g: any) => ({
          name: g.name,
          targetAmount: parseFloat(g.targetAmount),
          currentAmount: parseFloat(g.currentAmount || 0),
          targetDate: new Date(g.targetDate),
          isCompleted: g.isCompleted || false,
          userId,
        })),
      });
    }

    return res.status(200).json({
      message: "Data synced successfully",
      syncedTransactions: transactions.length,
      syncedBudgets: budgets.length,
      syncedGoals: goals.length,
    });
  } catch (error) {
    return res.status(500).json({ error: "Failed to synchronize guest data" });
  }
}
