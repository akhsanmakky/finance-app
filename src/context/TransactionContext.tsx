
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { ReactNode } from "react";

import type { Transaction } from "../constants/types";

import {
  deleteTransactionById,
  fetchTransactions,
  insertTransaction,
} from "../services/supabaseTransactionService";

import type {
  NewTransaction,
} from "../services/supabaseTransactionService";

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

const TransactionContext =
  createContext<TransactionContextType | null>(null);

export function TransactionProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { user } = useAuth();

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loadedUserId, setLoadedUserId] = useState<string | null>(null);

  const [reloadVersion, setReloadVersion] = useState(0);
  const [completedRequestKey, setCompletedRequestKey] =
    useState<string | null>(null);

  const [requestError, setRequestError] = useState<{
    userId: string;
    message: string;
  } | null>(null);

  const userId = user?.id ?? null;

  const requestKey = userId
    ? `${userId}:${reloadVersion}`
    : null;

  // Memuat transaksi ketika pengguna login atau berganti akun.
  useEffect(() => {
    if (!userId || !requestKey) {
      return;
    }

    // Simpan nilai yang sudah dipastikan tidak null.
    const activeUserId = userId;
    const activeRequestKey = requestKey;

    let isActive = true;

    async function loadTransactions() {
      try {
        const data = await fetchTransactions();

        if (!isActive) return;

        setTransactions(data);
        setLoadedUserId(activeUserId);
        setRequestError(null);
      } catch (err: unknown) {
        if (!isActive) return;

        setRequestError({
          userId: activeUserId,
          message:
            err instanceof Error
              ? err.message
              : "Gagal memuat transaksi.",
        });
      } finally {
        if (isActive) {
          setCompletedRequestKey(activeRequestKey);
        }
      }
    }

    void loadTransactions();

    return () => {
      isActive = false;
    };
  }, [userId, requestKey]);

  // Status loading berdasarkan permintaan akun aktif.
  const loading = Boolean(
    userId && completedRequestKey !== requestKey
  );

  // Hanya tampilkan transaksi akun yang sedang login.
  const visibleTransactions =
    userId && loadedUserId === userId
      ? transactions
      : [];

  // Tampilkan error untuk akun yang sedang aktif.
  const visibleError =
    requestError?.userId === userId
      ? requestError.message
      : null;

  // Memuat ulang transaksi.
  const reload = useCallback(() => {
    if (!userId) return;

    setReloadVersion((previous) => previous + 1);
  }, [userId]);

  // Menyimpan transaksi ke Supabase dan mengirim notifikasi.
  const addTransaction = async (item: NewTransaction) => {
    const saved = await insertTransaction(item);

    // Perbarui daftar transaksi setelah berhasil disimpan.
    setTransactions((previous) => [saved, ...previous]);

    // Notifikasi tidak membatalkan penyimpanan transaksi.
    await notifyTransactionSaved(saved);
  };

  // Menghapus transaksi dari Supabase.
  const removeTransaction = async (id: string) => {
    await deleteTransactionById(id);

    setTransactions((previous) =>
      previous.filter((transaction) => transaction.id !== id)
    );
  };

  return (
    <TransactionContext.Provider
      value={{
        transactions: visibleTransactions,
        loading,
        error: visibleError,
        addTransaction,
        removeTransaction,
        reload,
      }}
    >
      {children}
    </TransactionContext.Provider>
  );
}

// Custom hook untuk mengakses TransactionContext.
export function useTransactions() {
  const context = useContext(TransactionContext);

  if (!context) {
    throw new Error(
      "useTransactions harus dipakai di dalam TransactionProvider"
    );
  }

  return context;
}
