import type { Student, Transaction } from "./types";

export function currency(value?: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(value ?? 0);
}

export function dateTime(value?: string): string {
  if (!value) return "Not recorded";
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

export function percentPaid(student?: Student): number {
  if (!student?.totalFees) return 0;
  return Math.min(100, Math.round(((student.paidFees ?? 0) / student.totalFees) * 100));
}

export function sumTransactions(transactions: Transaction[]): number {
  return transactions.reduce((total, transaction) => total + (transaction.amount ?? 0), 0);
}

export function byNewestTransaction(a: Transaction, b: Transaction): number {
  return new Date(b.transactionDate).getTime() - new Date(a.transactionDate).getTime();
}
