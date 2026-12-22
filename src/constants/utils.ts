import type { Summary, Transaction } from "./types";

// CUSTOM FUNCTION 1: format angka jadi "Rp 1.000.000"
export const formatRupiah = (amount: number): string =>
  "Rp " + amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");

// CUSTOM FUNCTION 2: hitung total pakai loop + kondisi
export const calculateSummary = (list: Transaction[]): Summary => {
  let totalIncome = 0;
  let totalExpense = 0;

  for (const item of list) {
    if (item.type === "income") {
      totalIncome += item.amount;
    } else {
      totalExpense += item.amount;
    }
  }

  return { totalIncome, totalExpense, balance: totalIncome - totalExpense };
};