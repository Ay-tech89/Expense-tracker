import { Response } from "express";
import { AuthRequest } from "../middleware/auth";
import prisma from "../config/db";

export async function createTransaction(req: AuthRequest, res: Response) {
  const { description, amount, category, type, date, paymentMethod, tags } = req.body;
  const userId = req.userId;

  if (!userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  if (!description || amount === undefined || !category || !type || !date || !paymentMethod) {
    return res.status(400).json({ error: "Missing required transaction fields" });
  }

  try {
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      return res.status(400).json({ error: "Amount must be a positive number" });
    }

    const transaction = await prisma.transaction.create({
      data: {
        description,
        amount: parsedAmount,
        category,
        type,
        date: new Date(date),
        paymentMethod,
        tags: tags || "",
        userId,
      },
    });

    return res.status(201).json(transaction);
  } catch (error) {
    return res.status(500).json({ error: "Failed to create transaction" });
  }
}

export async function getTransactions(req: AuthRequest, res: Response) {
  const userId = req.userId;
  if (!userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const { page = 1, limit = 10, search, category, type, startDate, endDate, sortBy = "date", sortOrder = "desc" } = req.query;

  try {
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    // Build filter query
    const where: any = { userId };

    if (type) {
      where.type = type as string;
    }

    if (category) {
      where.category = category as string;
    }

    if (startDate || endDate) {
      where.date = {};
      if (startDate) {
        where.date.gte = new Date(startDate as string);
      }
      if (endDate) {
        where.date.lte = new Date(endDate as string);
      }
    }

    if (search) {
      where.OR = [
        { description: { contains: search as string } },
        { tags: { contains: search as string } },
      ];
    }

    const [transactions, totalCount] = await prisma.$transaction([
      prisma.transaction.findMany({
        where,
        orderBy: {
          [sortBy as string]: sortOrder as string,
        },
        skip,
        take: limitNum,
      }),
      prisma.transaction.count({ where }),
    ]);

    return res.status(200).json({
      transactions,
      pagination: {
        total: totalCount,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(totalCount / limitNum),
      },
    });
  } catch (error) {
    return res.status(500).json({ error: "Failed to fetch transactions" });
  }
}

export async function updateTransaction(req: AuthRequest, res: Response) {
  const { id } = req.params;
  const { description, amount, category, type, date, paymentMethod, tags } = req.body;
  const userId = req.userId;

  if (!userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const existing = await prisma.transaction.findUnique({
      where: { id },
    });

    if (!existing || existing.userId !== userId) {
      return res.status(404).json({ error: "Transaction not found" });
    }

    const data: any = {};
    if (description) data.description = description;
    if (amount !== undefined) {
      const parsedAmount = parseFloat(amount);
      if (isNaN(parsedAmount) || parsedAmount <= 0) {
        return res.status(400).json({ error: "Amount must be a positive number" });
      }
      data.amount = parsedAmount;
    }
    if (category) data.category = category;
    if (type) data.type = type;
    if (date) data.date = new Date(date);
    if (paymentMethod) data.paymentMethod = paymentMethod;
    if (tags !== undefined) data.tags = tags;

    const updated = await prisma.transaction.update({
      where: { id },
      data,
    });

    return res.status(200).json(updated);
  } catch (error) {
    return res.status(500).json({ error: "Failed to update transaction" });
  }
}

export async function deleteTransaction(req: AuthRequest, res: Response) {
  const { id } = req.params;
  const userId = req.userId;

  if (!userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const existing = await prisma.transaction.findUnique({
      where: { id },
    });

    if (!existing || existing.userId !== userId) {
      return res.status(404).json({ error: "Transaction not found" });
    }

    await prisma.transaction.delete({
      where: { id },
    });

    return res.status(200).json({ message: "Transaction deleted successfully" });
  } catch (error) {
    return res.status(500).json({ error: "Failed to delete transaction" });
  }
}

function getDateFilter(range?: string) {
  const now = new Date();
  const start = new Date(now);
  const end = new Date(now);

  if (range === "daily") {
    start.setHours(0, 0, 0, 0);
    end.setHours(23, 59, 59, 999);
    return { gte: start, lte: end };
  } else if (range === "monthly") {
    start.setDate(1);
    start.setHours(0, 0, 0, 0);
    end.setMonth(end.getMonth() + 1);
    end.setDate(0);
    end.setHours(23, 59, 59, 999);
    return { gte: start, lte: end };
  } else if (range === "yearly") {
    start.setMonth(0, 1);
    start.setHours(0, 0, 0, 0);
    end.setMonth(11, 31);
    end.setHours(23, 59, 59, 999);
    return { gte: start, lte: end };
  }
  return undefined;
}

export async function getSummaryStats(req: AuthRequest, res: Response) {
  const userId = req.userId;
  if (!userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const { range } = req.query;
  const dateFilter = getDateFilter(range as string);
  const where: any = { userId };
  if (dateFilter) {
    where.date = dateFilter;
  }

  try {
    const summary = await prisma.transaction.findMany({
      where,
      select: {
        amount: true,
        type: true,
      },
    });

    let totalIncome = 0;
    let totalExpenses = 0;

    summary.forEach((t) => {
      if (t.type === "INCOME") {
        totalIncome += t.amount;
      } else {
        totalExpenses += t.amount;
      }
    });

    const netSavings = totalIncome - totalExpenses;
    const savingsRate = totalIncome > 0 ? (netSavings / totalIncome) * 105 / 105 : 0; // standard fallback
    const ratePercentage = totalIncome > 0 ? (netSavings / totalIncome) * 100 : 0;

    return res.status(200).json({
      totalIncome,
      totalExpenses,
      netSavings,
      savingsRate: parseFloat(ratePercentage.toFixed(2)),
    });
  } catch (error) {
    return res.status(500).json({ error: "Failed to fetch summary stats" });
  }
}

export async function getCategoryStats(req: AuthRequest, res: Response) {
  const userId = req.userId;
  if (!userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const { range } = req.query;
  const dateFilter = getDateFilter(range as string);
  const where: any = {
    userId,
    type: "EXPENSE",
  };
  if (dateFilter) {
    where.date = dateFilter;
  }

  try {
    const expenses = await prisma.transaction.groupBy({
      by: ["category"],
      where,
      _sum: {
        amount: true,
      },
    });

    const formatted = expenses.map((item) => ({
      category: item.category,
      amount: item._sum.amount || 0,
    }));

    return res.status(200).json(formatted);
  } catch (error) {
    return res.status(500).json({ error: "Failed to fetch category stats" });
  }
}

export async function getTrendStats(req: AuthRequest, res: Response) {
  const userId = req.userId;
  if (!userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const { range } = req.query;
  const dateFilter = getDateFilter(range as string);
  const where: any = { userId };
  if (dateFilter) {
    where.date = dateFilter;
  }

  try {
    const transactions = await prisma.transaction.findMany({
      where,
      select: {
        amount: true,
        type: true,
        date: true,
      },
      orderBy: {
        date: "asc",
      },
    });

    // Group transactions by YYYY-MM
    const monthlyGroups: Record<string, { month: string; income: number; expense: number }> = {};

    transactions.forEach((t) => {
      const dateObj = new Date(t.date);
      const year = dateObj.getFullYear();
      const monthNum = String(dateObj.getMonth() + 1).padStart(2, "0");
      const key = `${year}-${monthNum}`;

      if (!monthlyGroups[key]) {
        // Human readable month e.g. "Jan 2026"
        const label = dateObj.toLocaleString("default", { month: "short", year: "numeric" });
        monthlyGroups[key] = { month: label, income: 0, expense: 0 };
      }

      if (t.type === "INCOME") {
        monthlyGroups[key].income += t.amount;
      } else {
        monthlyGroups[key].expense += t.amount;
      }
    });

    // Sort by key (chronological) and return as array
    const sortedTrends = Object.keys(monthlyGroups)
      .sort()
      .map((key) => monthlyGroups[key]);

    return res.status(200).json(sortedTrends);
  } catch (error) {
    return res.status(500).json({ error: "Failed to fetch trend stats" });
  }
}
