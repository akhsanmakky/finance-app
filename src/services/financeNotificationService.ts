
import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import type { TransactionType } from "../constants/types";

type TransactionNotification = {
  id: string;
  title: string;
  amount: number;
  type: TransactionType;
};

export async function notifyTransactionSaved(
  transaction: TransactionNotification
): Promise<void> {
  // Notifikasi native tidak dijalankan di browser.
  if (Platform.OS === "web") return;

  try {
    // Periksa izin notifikasi.
    let permission = await Notifications.getPermissionsAsync();

    // Minta izin jika belum diberikan dan masih bisa diminta.
    if (!permission.granted && permission.canAskAgain) {
      permission = await Notifications.requestPermissionsAsync();
    }

    // Jangan mengganggu proses penyimpanan transaksi
    // apabila pengguna menolak izin.
    if (!permission.granted) return;

    const formattedAmount = new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(transaction.amount);

    const isIncome = transaction.type === "income";

    await Notifications.scheduleNotificationAsync({
      content: {
        title: isIncome
          ? "Pemasukan berhasil dicatat"
          : "Pengeluaran berhasil dicatat",
        body: `${transaction.title} • ${formattedAmount}`,
        sound: true,
        data: {
          transactionId: transaction.id,
          notificationType: "transaction",
        },
      },
      trigger: null,
    });
  } catch (error) {
    // Kegagalan notifikasi tidak boleh membatalkan transaksi.
    console.warn("Gagal menampilkan notifikasi transaksi:", error);
  }
}
