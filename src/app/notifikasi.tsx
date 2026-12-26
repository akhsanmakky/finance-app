import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Notifications from "expo-notifications";
import * as SecureStore from "expo-secure-store";

import {
  requestNotificationPermission,
  sendImmediateNotification,
  scheduleOneMinuteNotification,
  scheduleDailyNotification,
  cancelNotification,
} from "../services/notificationService";

const STORAGE_KEY = "financeflow-last-notification-id";

async function loadNotificationStatus() {
  const [permission, scheduled, savedId] = await Promise.all([
    Notifications.getPermissionsAsync(),
    Notifications.getAllScheduledNotificationsAsync(),
    SecureStore.getItemAsync(STORAGE_KEY),
  ]);

  return {
    permissionStatus: permission.granted
      ? "Diizinkan"
      : "Belum diizinkan",
    scheduledCount: scheduled.length,
    lastNotificationId: savedId,
  };
}

type IconName = keyof typeof Ionicons.glyphMap;

interface ActionCardProps {
  icon: IconName;
  title: string;
  description: string;
  color: string;
  backgroundColor: string;
  badge?: string;
  onPress: () => void;
  disabled: boolean;
}

function ActionCard({
  icon,
  title,
  description,
  color,
  backgroundColor,
  badge,
  onPress,
  disabled,
}: ActionCardProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.actionCard,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <View
        style={[
          styles.actionIcon,
          { backgroundColor },
        ]}
      >
        <Ionicons name={icon} size={23} color={color} />
      </View>

      <View style={styles.actionInfo}>
        <Text style={styles.actionTitle}>{title}</Text>
        <Text style={styles.actionDescription}>{description}</Text>
        {badge && (
          <View style={styles.actionBadge}>
            <Text style={styles.actionBadgeText}>{badge}</Text>
          </View>
        )}
      </View>

      <Ionicons
        name="chevron-forward"
        size={19}
        color="#A0A0A0"
      />
    </Pressable>
  );
}

export default function NotificationScreen() {
  const [busy, setBusy] = useState(false);
  const [permissionStatus, setPermissionStatus] = useState("Memeriksa...");
  const [scheduledCount, setScheduledCount] = useState(0);
  const [lastNotificationId, setLastNotificationId] =
    useState<string | null>(null);

  const permissionGranted = permissionStatus === "Diizinkan";

  async function refreshStatus() {
    try {
      const status = await loadNotificationStatus();

      setPermissionStatus(status.permissionStatus);
      setScheduledCount(status.scheduledCount);
      setLastNotificationId(status.lastNotificationId);
    } catch (error) {
      console.error("Gagal memuat status notifikasi:", error);
    }
  }

  // Memuat status awal secara asynchronous dan membersihkan proses
  // apabila layar dilepas sebelum data selesai dibaca.
  useEffect(() => {
    let isActive = true;

    loadNotificationStatus()
      .then((status) => {
        if (!isActive) return;

        setPermissionStatus(status.permissionStatus);
        setScheduledCount(status.scheduledCount);
        setLastNotificationId(status.lastNotificationId);
      })
      .catch((error: unknown) => {
        if (isActive) {
          console.error("Gagal memuat status notifikasi:", error);
        }
      });

    return () => {
      isActive = false;
    };
  }, []);

  async function handleSendNow() {
    try {
      setBusy(true);

      const granted = await requestNotificationPermission();

      if (!granted) {
        Alert.alert(
          "Izin diperlukan",
          "Aktifkan izin notifikasi melalui pengaturan perangkat."
        );
        await refreshStatus();
        return;
      }

      await sendImmediateNotification();

      Alert.alert(
        "Berhasil",
        "Notifikasi berhasil dikirim ke perangkat."
      );

      await refreshStatus();
    } catch (error) {
      Alert.alert(
        "Gagal",
        error instanceof Error ? error.message : "Terjadi kesalahan."
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleSchedule(
    scheduleFunction: () => Promise<string>,
    label: string
  ) {
    try {
      setBusy(true);

      const granted = await requestNotificationPermission();

      if (!granted) {
        Alert.alert(
          "Izin diperlukan",
          "Aktifkan izin notifikasi terlebih dahulu."
        );
        await refreshStatus();
        return;
      }

      const previousId = await SecureStore.getItemAsync(STORAGE_KEY);

      if (previousId) {
        await cancelNotification(previousId);
      }

      const newId = await scheduleFunction();

      await SecureStore.setItemAsync(STORAGE_KEY, newId);
      setLastNotificationId(newId);

      Alert.alert("Berhasil", label);
      await refreshStatus();
    } catch (error) {
      Alert.alert(
        "Gagal",
        error instanceof Error ? error.message : "Terjadi kesalahan."
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleCancel() {
    try {
      setBusy(true);

      const notificationId =
        lastNotificationId ??
        (await SecureStore.getItemAsync(STORAGE_KEY));

      if (!notificationId) {
        Alert.alert(
          "Informasi",
          "Belum ada notifikasi terjadwal yang tersimpan."
        );
        return;
      }

      await cancelNotification(notificationId);
      await SecureStore.deleteItemAsync(STORAGE_KEY);
      setLastNotificationId(null);

      Alert.alert(
        "Berhasil",
        "Pengingat terjadwal berhasil dibatalkan."
      );

      await refreshStatus();
    } catch (error) {
      Alert.alert(
        "Gagal",
        error instanceof Error ? error.message : "Terjadi kesalahan."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <SafeAreaView style={styles.screen} edges={["bottom"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>FINANCE APP</Text>
            <Text style={styles.heading}>Notifikasi</Text>
            <Text style={styles.subtitle}>
              Kelola pengingat dan pemberitahuan keuangan.
            </Text>
          </View>

          <Pressable
            style={styles.refreshIcon}
            onPress={() => void refreshStatus()}
            disabled={busy}
            accessibilityRole="button"
            accessibilityLabel="Perbarui status notifikasi"
          >
            <Ionicons name="refresh-outline" size={22} color="#202020" />
          </Pressable>
        </View>

        {/* HERO CARD */}
        <View style={styles.heroCard}>
          <View style={styles.heroTop}>
            <View style={styles.heroIcon}>
              <Ionicons
                name="notifications"
                size={27}
                color="#202020"
              />
            </View>

            <View style={styles.heroLabel}>
              <Text style={styles.heroLabelText}>FINANCIAL REMINDER</Text>
            </View>
          </View>

          <Text style={styles.heroTitle}>
            Jangan lewatkan informasi keuanganmu.
          </Text>

          <Text style={styles.heroDescription}>
            Dapatkan pengingat transaksi dan jadwal keuangan
            langsung melalui notifikasi perangkat.
          </Text>

          <View style={styles.heroBottom}>
            <Ionicons
              name="shield-checkmark-outline"
              size={16}
              color="#D8F36A"
            />
            <Text style={styles.heroBottomText}>
              Pengaturan notifikasi perangkat
            </Text>
          </View>
        </View>

        {/* STATUS */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Status notifikasi</Text>
        </View>

        <View style={styles.statusCard}>
          <View style={styles.statusRow}>
            <View style={styles.statusIcon}>
              <Ionicons
                name="notifications-outline"
                size={21}
                color="#202020"
              />
            </View>

            <View style={styles.statusInfo}>
              <Text style={styles.statusTitle}>Izin perangkat</Text>
              <Text style={styles.statusDescription}>
                Status akses notifikasi perangkat
              </Text>
            </View>

            <View
              style={[
                styles.statusBadge,
                permissionGranted
                  ? styles.statusBadgeSuccess
                  : styles.statusBadgeWarning,
              ]}
            >
              <View
                style={[
                  styles.statusDot,
                  permissionGranted
                    ? styles.statusDotSuccess
                    : styles.statusDotWarning,
                ]}
              />
              <Text
                style={[
                  styles.statusBadgeText,
                  permissionGranted
                    ? styles.statusTextSuccess
                    : styles.statusTextWarning,
                ]}
              >
                {permissionStatus}
              </Text>
            </View>
          </View>

          <View style={styles.statusDivider} />

          <View style={styles.statusRow}>
            <View style={styles.statusIcon}>
              <Ionicons
                name="calendar-outline"
                size={21}
                color="#202020"
              />
            </View>

            <View style={styles.statusInfo}>
              <Text style={styles.statusTitle}>Pengingat terjadwal</Text>
              <Text style={styles.statusDescription}>
                Total jadwal aktif pada perangkat
              </Text>
            </View>

            <Text style={styles.scheduledNumber}>{scheduledCount}</Text>
          </View>
        </View>

        {/* ACTION SECTION */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Pengaturan pengingat</Text>
            <Text style={styles.sectionSubtitle}>
              Pilih aktivitas notifikasi
            </Text>
          </View>
        </View>

        <View style={styles.actions}>
          <ActionCard
            icon="paper-plane-outline"
            title="Uji Notifikasi"
            description="Kirim pemberitahuan langsung ke perangkat."
            color="#2563EB"
            backgroundColor="#EAF1FF"
            badge="Tes sekarang"
            onPress={() => void handleSendNow()}
            disabled={busy}
          />

          <ActionCard
            icon="time-outline"
            title="Pengingat 1 Menit"
            description="Coba notifikasi terjadwal dalam satu menit."
            color="#D97706"
            backgroundColor="#FFF3DD"
            onPress={() =>
              void handleSchedule(
                scheduleOneMinuteNotification,
                "Pengingat berhasil dijadwalkan satu menit dari sekarang."
              )
            }
            disabled={busy}
          />

          <ActionCard
            icon="calendar-number-outline"
            title="Pengingat Harian"
            description="Jadwalkan pemberitahuan setiap pukul 20.00."
            color="#16835B"
            backgroundColor="#E2F6EC"
            badge="Setiap hari"
            onPress={() =>
              void handleSchedule(
                scheduleDailyNotification,
                "Pengingat harian pukul 20.00 berhasil dibuat."
              )
            }
            disabled={busy}
          />
        </View>

        {/* CANCEL SECTION */}
        <View style={styles.cancelCard}>
          <View style={styles.cancelInfo}>
            <View style={styles.cancelIcon}>
              <Ionicons
                name="close-circle-outline"
                size={22}
                color="#DC4545"
              />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.cancelTitle}>Batalkan pengingat</Text>
              <Text style={styles.cancelDescription}>
                Hapus jadwal terakhir yang disimpan.
              </Text>
            </View>
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.cancelButton,
              pressed && styles.pressed,
              busy && styles.disabled,
            ]}
            onPress={() => void handleCancel()}
            disabled={busy}
            accessibilityRole="button"
          >
            <Text style={styles.cancelButtonText}>
              Batalkan Jadwal Terakhir
            </Text>
          </Pressable>
        </View>

        {/* INFORMATION */}
        <View style={styles.infoBox}>
          <Ionicons
            name="information-circle-outline"
            size={19}
            color="#64748B"
          />

          <Text style={styles.infoText}>
            Pastikan izin notifikasi sudah diberikan melalui pengaturan
            perangkat agar pemberitahuan dapat muncul.
          </Text>
        </View>

        {busy && (
          <View style={styles.loading}>
            <ActivityIndicator size="small" color="#202020" />
            <Text style={styles.loadingText}>Memproses...</Text>
          </View>
        )}

        <Text style={styles.footer}>
          FINANCE APP • NOTIFICATION CENTER
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F7F6EF",
  },

  content: {
    padding: 20,
    paddingBottom: 40,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 22,
  },

  eyebrow: {
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 2,
    color: "#777777",
    marginBottom: 5,
  },

  heading: {
    fontSize: 28,
    fontWeight: "900",
    color: "#202020",
  },

  subtitle: {
    fontSize: 12,
    color: "#777777",
    marginTop: 5,
  },

  refreshIcon: {
    height: 44,
    width: 44,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E2E0D6",
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  heroCard: {
    backgroundColor: "#202020",
    borderRadius: 22,
    padding: 20,
    marginBottom: 27,
  },

  heroTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 21,
  },

  heroIcon: {
    width: 49,
    height: 49,
    borderRadius: 16,
    backgroundColor: "#D8F36A",
    alignItems: "center",
    justifyContent: "center",
  },

  heroLabel: {
    backgroundColor: "#383838",
    borderRadius: 20,
    paddingHorizontal: 11,
    paddingVertical: 7,
  },

  heroLabelText: {
    color: "#D8F36A",
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1,
  },

  heroTitle: {
    color: "#FFFFFF",
    fontWeight: "900",
    fontSize: 21,
    lineHeight: 29,
    maxWidth: 270,
  },

  heroDescription: {
    color: "#BDBDBD",
    fontSize: 12,
    lineHeight: 19,
    marginTop: 9,
  },

  heroBottom: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 21,
    gap: 8,
  },

  heroBottomText: {
    color: "#D8F36A",
    fontSize: 10,
    fontWeight: "700",
  },

  sectionHeader: {
    marginBottom: 13,
    marginTop: 2,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "900",
    color: "#202020",
  },

  sectionSubtitle: {
    fontSize: 11,
    color: "#888888",
    marginTop: 4,
  },

  statusCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#EAE8DE",
    paddingHorizontal: 15,
    marginBottom: 27,
  },

  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
  },

  statusIcon: {
    height: 42,
    width: 42,
    borderRadius: 13,
    backgroundColor: "#F2F2EC",
    alignItems: "center",
    justifyContent: "center",
  },

  statusInfo: {
    flex: 1,
    marginLeft: 12,
  },

  statusTitle: {
    fontSize: 12,
    fontWeight: "800",
    color: "#202020",
  },

  statusDescription: {
    color: "#969696",
    fontSize: 10,
    marginTop: 4,
  },

  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: 20,
    gap: 5,
  },

  statusBadgeSuccess: {
    backgroundColor: "#E8F7ED",
  },

  statusBadgeWarning: {
    backgroundColor: "#FFF4DF",
  },

  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 5,
  },

  statusDotSuccess: {
    backgroundColor: "#26965C",
  },

  statusDotWarning: {
    backgroundColor: "#D99020",
  },

  statusBadgeText: {
    fontSize: 9,
    fontWeight: "800",
  },

  statusTextSuccess: {
    color: "#23814D",
  },

  statusTextWarning: {
    color: "#B57616",
  },

  statusDivider: {
    height: 1,
    backgroundColor: "#F0EFE9",
  },

  scheduledNumber: {
    fontSize: 22,
    fontWeight: "900",
    color: "#202020",
    paddingHorizontal: 7,
  },

  actions: {
    gap: 11,
    marginBottom: 23,
  },

  actionCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#EAE8DE",
    borderRadius: 17,
    padding: 14,
    minHeight: 88,
  },

  actionIcon: {
    width: 47,
    height: 47,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },

  actionInfo: {
    flex: 1,
    marginLeft: 13,
    marginRight: 8,
  },

  actionTitle: {
    color: "#202020",
    fontWeight: "900",
    fontSize: 13,
  },

  actionDescription: {
    fontSize: 10,
    lineHeight: 15,
    color: "#888888",
    marginTop: 4,
  },

  actionBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#F0F4E3",
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 4,
    marginTop: 7,
  },

  actionBadgeText: {
    color: "#667D27",
    fontWeight: "800",
    fontSize: 9,
  },

  cancelCard: {
    padding: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#F0DEDE",
    borderRadius: 18,
  },

  cancelInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },

  cancelIcon: {
    height: 42,
    width: 42,
    borderRadius: 13,
    backgroundColor: "#FFF0F0",
    alignItems: "center",
    justifyContent: "center",
  },

  cancelTitle: {
    fontWeight: "900",
    fontSize: 12,
    color: "#202020",
  },

  cancelDescription: {
    color: "#888888",
    fontSize: 10,
    marginTop: 4,
  },

  cancelButton: {
    alignItems: "center",
    justifyContent: "center",
    padding: 13,
    borderWidth: 1,
    borderColor: "#E9CACA",
    backgroundColor: "#FFF5F5",
    borderRadius: 11,
    marginTop: 15,
  },

  cancelButtonText: {
    color: "#C63E3E",
    fontSize: 11,
    fontWeight: "900",
  },

  infoBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 9,
    marginTop: 18,
    paddingHorizontal: 4,
  },

  infoText: {
    flex: 1,
    color: "#777777",
    fontSize: 10,
    lineHeight: 16,
  },

  loading: {
    marginTop: 20,
    alignItems: "center",
    gap: 8,
  },

  loadingText: {
    color: "#777777",
    fontSize: 11,
  },

  footer: {
    textAlign: "center",
    color: "#B0ADA2",
    fontWeight: "800",
    fontSize: 9,
    letterSpacing: 1.5,
    marginTop: 27,
  },

  pressed: {
    opacity: 0.75,
  },

  disabled: {
    opacity: 0.55,
  },
});
