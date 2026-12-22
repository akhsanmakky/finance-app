import type { Transaction } from "../constants/types";
import { supabase } from "../lib/supabase";

// Data baru belum punya id (id dibuat oleh database)
export type NewTransaction = Omit<Transaction, "id">;

// Bentuk satu baris dari tabel "transactions"
interface TransactionRow {
  id: string;
  title: string;
  amount: number | string;
  type: Transaction["type"];
  category: Transaction["category"];
  date: string;
  note: string | null;
}

const COLUMNS = "id, title, amount, type, category, date, note";

// Mengubah baris database menjadi objek Transaction di aplikasi
const toTransaction = (row: TransactionRow): Transaction => ({
  id: row.id,
  title: row.title,
  amount: Number(row.amount),
  type: row.type,
  category: row.category,
  date: row.date,
  note: row.note ?? undefined,
});

// SELECT: RLS otomatis hanya mengembalikan transaksi milik user yang login
export async function fetchTransactions(): Promise<Transaction[]> {
  const { data, error } = await supabase
    .from("transactions")
    .select(COLUMNS)
    .order("date", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }
  return (data as TransactionRow[]).map(toTransaction);
}

// INSERT: user_id diisi otomatis oleh database (default auth.uid())
export async function insertTransaction(item: NewTransaction): Promise<Transaction> {
  const { data, error } = await supabase
    .from("transactions")
    .insert({
      title: item.title,
      amount: item.amount,
      type: item.type,
      category: item.category,
      date: item.date,
      note: item.note ?? null,
    })
    .select(COLUMNS)
    .single();

  if (error) {
    throw new Error(error.message);
  }
  return toTransaction(data as TransactionRow);
}

// DELETE: RLS memastikan user hanya bisa menghapus transaksinya sendiri
export async function deleteTransactionById(id: string): Promise<void> {
  const { error } = await supabase.from("transactions").delete().eq("id", id);

  if (error) {
    throw new Error(error.message);
  }
}
