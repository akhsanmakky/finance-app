import { Platform } from "react-native";
import * as Notifications from "expo-notifications";

// Meminta izin notifikasi dari pengguna.
export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "Notifikasi FinanceFlow",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#208AEF",
    });
  }

  const currentPermission = await Notifications.getPermissionsAsync();

  let finalStatus = currentPermission.status;

  if (finalStatus !== "granted") {
    const requestedPermission =
      await Notifications.requestPermissionsAsync();

    finalStatus = requestedPermission.status;
  }

  return finalStatus === "granted";
}

// Mengirim notifikasi langsung.
export async function sendImmediateNotification(): Promise<string> {
  return Notifications.scheduleNotificationAsync({
    content: {
      title: "FinanceFlow",
      body: "Jangan lupa mencatat pemasukan dan pengeluaran hari ini!",
      sound: "default",
      data: {
        screen: "dashboard",
      },
    },
    trigger: null,
  });
}

// Menjadwalkan notifikasi satu menit kemudian.
export async function scheduleOneMinuteNotification(): Promise<string> {
  return Notifications.scheduleNotificationAsync({
    content: {
      title: "Pengingat FinanceFlow",
      body: "Ini adalah notifikasi terjadwal selama satu menit.",
      sound: "default",
      data: {
        screen: "dashboard",
      },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 60,
    },
  });
}

// Menjadwalkan pengingat setiap hari pukul 20.00.
export async function scheduleDailyNotification(): Promise<string> {
  return Notifications.scheduleNotificationAsync({
    content: {
      title: "Pengingat Keuangan Harian",
      body: "Yuk, periksa dan catat keuanganmu hari ini!",
      sound: "default",
      data: {
        screen: "dashboard",
      },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: 20,
      minute: 0,
    },
  });
}

// Membatalkan notifikasi berdasarkan ID.
export async function cancelNotification(
  notificationId: string
): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(notificationId);
}