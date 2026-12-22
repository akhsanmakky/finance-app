import type { Transaction } from "./types";

// ARRAY OF OBJECTS: data awal (dipindah dari index.tsx)
export const initialTransactions: Transaction[] = [
  { id: "1", title: "Gaji Freelance", amount: 2500000, type: "income", category: "gaji", date: "2026-10-01" },
  { id: "2", title: "Makan Siang", amount: 25000, type: "expense", category: "makan", date: "2026-10-02", note: "Bakso" },
  { id: "3", title: "Bensin Motor", amount: 40000, type: "expense", category: "transport", date: "2026-10-02" },
  { id: "4", title: "Token Listrik", amount: 100000, type: "expense", category: "tagihan", date: "2026-10-03" },
  { id: "5", title: "Beli Buku", amount: 85000, type: "expense", category: "belanja", date: "2026-10-04" },
];