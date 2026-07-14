import { Response } from "express";
import { AuthRequest } from "../middleware/auth";
import prisma from "../config/db";

export async function createGoal(req: AuthRequest, res: Response) {
  const { name, targetAmount, targetDate } = req.body;
  const userId = req.userId;

  if (!userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  if (!name || targetAmount === undefined || !targetDate) {
    return res.status(400).json({ error: "Missing required goal fields" });
  }

  try {
    const parsedTarget = parseFloat(targetAmount);
    if (isNaN(parsedTarget) || parsedTarget <= 0) {
      return res.status(400).json({ error: "Target amount must be a positive number" });
    }

    const goal = await prisma.goal.create({
      data: {
        name,
        targetAmount: parsedTarget,
        currentAmount: 0,
        targetDate: new Date(targetDate),
        userId,
      },
    });

    return res.status(201).json(goal);
  } catch (error) {
    return res.status(500).json({ error: "Failed to create savings goal" });
  }
}

export async function getGoals(req: AuthRequest, res: Response) {
  const userId = req.userId;
  if (!userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const goals = await prisma.goal.findMany({
      where: { userId },
      orderBy: { targetDate: "asc" },
    });

    return res.status(200).json(goals);
  } catch (error) {
    return res.status(500).json({ error: "Failed to fetch savings goals" });
  }
}

export async function updateGoal(req: AuthRequest, res: Response) {
  const { id } = req.params;
  const { name, targetAmount, targetDate } = req.body;
  const userId = req.userId;

  if (!userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const existing = await prisma.goal.findUnique({
      where: { id },
    });

    if (!existing || existing.userId !== userId) {
      return res.status(404).json({ error: "Savings goal not found" });
    }

    const data: any = {};
    if (name) data.name = name;
    if (targetAmount !== undefined) {
      const parsedTarget = parseFloat(targetAmount);
      if (isNaN(parsedTarget) || parsedTarget <= 0) {
        return res.status(400).json({ error: "Target amount must be a positive number" });
      }
      data.targetAmount = parsedTarget;
      // Re-evaluate if completed
      data.isCompleted = existing.currentAmount >= parsedTarget;
    }
    if (targetDate) data.targetDate = new Date(targetDate);

    const updated = await prisma.goal.update({
      where: { id },
      data,
    });

    return res.status(200).json(updated);
  } catch (error) {
    return res.status(500).json({ error: "Failed to update savings goal" });
  }
}

export async function deleteGoal(req: AuthRequest, res: Response) {
  const { id } = req.params;
  const userId = req.userId;

  if (!userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const existing = await prisma.goal.findUnique({
      where: { id },
    });

    if (!existing || existing.userId !== userId) {
      return res.status(404).json({ error: "Savings goal not found" });
    }

    await prisma.goal.delete({
      where: { id },
    });

    return res.status(200).json({ message: "Savings goal deleted successfully" });
  } catch (error) {
    return res.status(500).json({ error: "Failed to delete savings goal" });
  }
}

export async function depositToGoal(req: AuthRequest, res: Response) {
  const { id } = req.params;
  const { amount } = req.body;
  const userId = req.userId;

  if (!userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  if (amount === undefined) {
    return res.status(400).json({ error: "Missing deposit amount" });
  }

  try {
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount === 0) {
      return res.status(400).json({ error: "Amount must be a non-zero number" });
    }

    const existing = await prisma.goal.findUnique({
      where: { id },
    });

    if (!existing || existing.userId !== userId) {
      return res.status(404).json({ error: "Savings goal not found" });
    }

    const newAmount = Math.max(0, existing.currentAmount + parsedAmount);
    const isCompleted = newAmount >= existing.targetAmount;

    const updated = await prisma.goal.update({
      where: { id },
      data: {
        currentAmount: newAmount,
        isCompleted,
      },
    });

    return res.status(200).json(updated);
  } catch (error) {
    return res.status(500).json({ error: "Failed to deposit to savings goal" });
  }
}
