import { Transaction } from "../types";

export function convertToCSV(transactions: Transaction[]): string {
  const headers = ["Description", "Amount", "Category", "Type", "Date", "PaymentMethod", "Tags"];
  const rows = transactions.map((t) => [
    `"${t.description.replace(/"/g, '""')}"`,
    t.amount,
    `"${t.category}"`,
    t.type,
    t.date.split("T")[0],
    t.paymentMethod,
    `"${(t.tags || "").replace(/"/g, '""')}"`,
  ]);

  return [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
}

export function parseCSV(csvText: string): Omit<Transaction, "id">[] {
  const lines = csvText.split("\n").map((line) => line.trim()).filter((line) => line.length > 0);
  if (lines.length <= 1) return [];

  const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
  const transactions: Omit<Transaction, "id">[] = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    // Regex to split comma-separated values while ignoring commas inside double-quotes
    const matches = line.match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g);
    if (!matches || matches.length < 5) continue;

    const values = matches.map((v) => v.replace(/^"|"$/g, "").trim());

    // Basic map based on headers order or index fallback
    const description = values[0] || "Imported Expense";
    const amount = parseFloat(values[1]) || 0;
    const category = values[2] || "Other";
    const typeStr = (values[3] || "EXPENSE").toUpperCase();
    const type = typeStr === "INCOME" ? "INCOME" : "EXPENSE";
    const date = values[4] ? new Date(values[4]).toISOString() : new Date().toISOString();
    const paymentMethodStr = (values[5] || "CASH").toUpperCase();
    
    let paymentMethod: any = "CASH";
    if (paymentMethodStr.includes("CREDIT")) paymentMethod = "CREDIT_CARD";
    else if (paymentMethodStr.includes("DEBIT")) paymentMethod = "DEBIT_CARD";
    else if (paymentMethodStr.includes("BANK") || paymentMethodStr.includes("TRANSFER")) paymentMethod = "BANK_TRANSFER";

    const tags = values[6] || "";

    if (amount > 0) {
      transactions.push({
        description,
        amount,
        category,
        type,
        date,
        paymentMethod,
        tags,
      });
    }
  }

  return transactions;
}
