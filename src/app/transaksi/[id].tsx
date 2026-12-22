
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Alert, Pressable, Text, View } from "react-native";

import * as Haptics from "expo-haptics";

import { formStyles } from "../../constants/formStyles";
import { formatRupiah } from "../../constants/utils";
import { useTransactions } from "../../context/TransactionContext";

export default function DetailTransaksi() {
  // ==========================================
  // 1. STATE DAN DATA TRANSAKSI
  // ==========================================

  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const { transactions, removeTransaction } = useTransactions();

  const [deleting, setDeleting] = useState(false);

  // Cari transaksi berdasarkan ID dari dynamic route.
  const item = transactions.find((t) => t.id === id);

  // ==========================================
  // 2. HANDLE DELETE TRANSACTION
  // ==========================================

  const handleDelete = async () => {
    if (!item || deleting) return;

    try {
      setDeleting(true);

      // Hapus transaksi dari Supabase.
      await removeTransaction(item.id);

      // Getaran sukses setelah transaksi berhasil dihapus.
      void Haptics.notificationAsync(
        Haptics.NotificationFeedbackType.Success
      ).catch(() => undefined);

      // Kembali ke halaman sebelumnya.
      router.back();
    } catch (error) {
      Alert.alert(
        "Gagal menghapus transaksi",
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat menghapus transaksi."
      );

      // Getaran error.
      void Haptics.notificationAsync(
        Haptics.NotificationFeedbackType.Error
      ).catch(() => undefined);
    } finally {
      setDeleting(false);
    }
  };

  // ==========================================
  // 3. CONFIRM DELETE
  // ==========================================

  const confirmDelete = () => {
    if (deleting) return;

    Alert.alert(
      "Hapus transaksi?",
      "Tindakan ini tidak bisa dibatalkan.",
      [
        {
          text: "Batal",
          style: "cancel",
        },
        {
          text: "Hapus",
          style: "destructive",
          onPress: () => {
            void handleDelete();
          },
        },
      ]
    );
  };

  // ==========================================
  // 4. HANDLE TRANSACTION NOT FOUND
  // ==========================================

  if (!item) {
    // Hindari tampilan "tidak ditemukan"
    // ketika penghapusan sedang berlangsung.
    if (deleting) {
      return <View style={formStyles.screen} />;
    }

    return (
      <View style={formStyles.screen}>
        <Text style={formStyles.emptyText}>
          Transaksi tidak ditemukan
        </Text>

        <Pressable
          style={formStyles.secondaryButton}
          onPress={() => router.replace("/")}
        >
          <Text style={formStyles.secondaryButtonText}>
            Ke Beranda
          </Text>
        </Pressable>
      </View>
    );
  }

  // ==========================================
  // 5. TRANSACTION INFORMATION
  // ==========================================

  const isIncome = item.type === "income";

  // ==========================================
  // 6. MAIN RENDER
  // ==========================================

  return (
    <View style={formStyles.screen}>
      <View style={formStyles.detailCard}>
        {/* Judul */}
        <View style={formStyles.detailRow}>
          <Text style={formStyles.detailLabel}>
            Judul
          </Text>

          <Text style={formStyles.detailValue}>
            {item.title}
          </Text>
        </View>

        {/* Nominal */}
        <View style={formStyles.detailRow}>
          <Text style={formStyles.detailLabel}>
            Nominal
          </Text>

          <Text
            style={[
              formStyles.detailValue,
              {
                color: isIncome ? "#16a34a" : "#dc2626",
              },
            ]}
          >
            {isIncome ? "+" : "-"} {formatRupiah(item.amount)}
          </Text>
        </View>

        {/* Tipe */}
        <View style={formStyles.detailRow}>
          <Text style={formStyles.detailLabel}>
            Tipe
          </Text>

          <Text style={formStyles.detailValue}>
            {isIncome ? "Pemasukan" : "Pengeluaran"}
          </Text>
        </View>

        {/* Kategori */}
        <View style={formStyles.detailRow}>
          <Text style={formStyles.detailLabel}>
            Kategori
          </Text>

          <Text style={formStyles.detailValue}>
            {item.category}
          </Text>
        </View>

        {/* Tanggal */}
        <View style={formStyles.detailRow}>
          <Text style={formStyles.detailLabel}>
            Tanggal
          </Text>

          <Text style={formStyles.detailValue}>
            {item.date}
          </Text>
        </View>

        {/* Catatan */}
        {item.note ? (
          <View style={formStyles.detailRow}>
            <Text style={formStyles.detailLabel}>
              Catatan
            </Text>

            <Text style={formStyles.detailValue}>
              {item.note}
            </Text>
          </View>
        ) : null}
      </View>

      {/* Kembali */}
      <Pressable
        style={[
          formStyles.addButton,
          { marginTop: 20 },
        ]}
        onPress={() => router.back()}
        disabled={deleting}
      >
        <Text style={formStyles.addButtonText}>
          Kembali
        </Text>
      </Pressable>

      {/* Ke Beranda */}
      <Pressable
        style={formStyles.secondaryButton}
        onPress={() => router.replace("/")}
        disabled={deleting}
      >
        <Text style={formStyles.secondaryButtonText}>
          Ke Beranda
        </Text>
      </Pressable>

      {/* Hapus Transaksi */}
      <Pressable
        style={[
          formStyles.secondaryButton,
          {
            borderColor: "#dc2626",
            opacity: deleting ? 0.6 : 1,
          },
        ]}
        onPress={confirmDelete}
        disabled={deleting}
      >
        <Text
          style={[
            formStyles.secondaryButtonText,
            { color: "#dc2626" },
          ]}
        >
          {deleting ? "Menghapus..." : "Hapus Transaksi"}
        </Text>
      </Pressable>
    </View>
  );
}
