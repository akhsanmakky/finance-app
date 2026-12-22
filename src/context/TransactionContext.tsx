
import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { Transaction } from "../constants/types";
import {
  deleteTransactionById,
  fetchTransactions,
  insertTransaction,
} from "../services/supabaseTransactionService";
import type { NewTransaction } from "../services/supabaseTransactionService";
import { notifyTransactionSaved } from "../services/financeNotificationService";
import { useAuth } from "./AuthContext";

interface TransactionContextType {
  transactions: Transaction[];
  loading: boolean;
  error: string | null;
  addTransaction: (item: NewTransaction) => Promise<void>;
  removeTransaction: (id: string) => Promise<void>;
  reload: () => void;
}

const TransactionContext = createContext<TransactionContextType | null>(null);

export function TransactionProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadTransactions = () => {
    setLoading(true);
    setError(null);

    fetchTransactions()
      .then((data) => {
        setTransactions(data);
      })
      .catch((err: Error) => {
        setError(err.message);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  // Muat transaksi ketika pengguna login atau berganti akun.
  useEffect(() => {
    if (user) {
      loadTransactions();
    } else {
      setTransactions([]);
      setError(null);
      setLoading(false);
    }
  }, [user?.id]);

  // Simpan transaksi ke Supabase dan tampilkan notifikasi.
  const addTransaction = async (item: NewTransaction) => {
    const saved = await insertTransaction(item);

    // Perbarui daftar transaksi setelah penyimpanan berhasil.
    setTransactions((prev) => [saved, ...prev]);

    // Tampilkan notifikasi berdasarkan transaksi yang tersimpan.
    // Fungsi notifikasi menangani error sendiri sehingga
    // kegagalan notifikasi tidak membatalkan transaksi.
    await notifyTransactionSaved(saved);
  };

  const removeTransaction = async (id: string) => {
    await deleteTransactionById(id);
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <TransactionContext.Provider
      value={{
        transactions,
        loading,
        error,
        addTransaction,
        removeTransaction,
        reload: loadTransactions,
      }}
    >
      {children}
    </TransactionContext.Provider>
  );
}

export function useTransactions() {
  const context = useContext(TransactionContext);

  if (!context) {
    throw new Error(
      "useTransactions harus dipakai di dalam TransactionProvider"
    );
  }

  return context;
}
