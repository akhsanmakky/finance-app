
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import type {
  Transaction,
  TransactionType,
} from "../constants/types";
import {
  calculateSummary,
  formatRupiah,
} from "../constants/utils";
import { useAuth } from "../context/AuthContext";
import { useTransactions } from "../context/TransactionContext";
import { SketchTheme as C } from "../constants/sketchTheme";

type Filter = "all" | TransactionType;

const filters: { id: Filter; label: string }[] = [
  { id: "all", label: "Semua" },
  { id: "income", label: "Masuk" },
  { id: "expense", label: "Keluar" },
];

export default function Index() {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const { transactions, loading, error, reload } = useTransactions();

  const [filter, setFilter] = useState<Filter>("all");
  const [showBalance, setShowBalance] = useState(true);

  const summary = calculateSummary(transactions);

  const metadataName =
    user?.user_metadata?.full_name ??
    user?.user_metadata?.display_name;

  const displayName =
    typeof metadataName === "string" && metadataName.trim()
      ? metadataName
      : user?.email?.split("@")[0] ?? "Pengguna";

  const visibleTransactions =
    filter === "all"
      ? transactions
      : transactions.filter((item) => item.type === filter);

  const confirmSignOut = () => {
    Alert.alert(
      "Keluar dari akun?",
      "Kamu harus login kembali untuk melihat transaksi.",
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Keluar",
          style: "destructive",
          onPress: () => {
            void signOut().catch((err) => {
              Alert.alert(
                "Gagal logout",
                err instanceof Error
                  ? err.message
                  : "Terjadi kesalahan."
              );
            });
          },
        },
      ]
    );
  };

  const renderTransaction = (item: Transaction) => {
    const income = item.type === "income";

    return (
      <Pressable
        key={item.id}
        style={({ pressed }) => [
          s.transactionCard,
          pressed && s.pressed,
        ]}
        onPress={() =>
          router.push({
            pathname: "/transaksi/[id]",
            params: { id: item.id },
          })
        }
      >
        <View
          style={[
            s.transactionIcon,
            { backgroundColor: income ? C.green : C.red },
          ]}
        >
          <Ionicons
            name={income ? "arrow-down" : "arrow-up"}
            size={22}
            color={C.ink}
          />
        </View>

        <View style={s.transactionInfo}>
          <Text style={s.transactionTitle} numberOfLines={1}>
            {item.title}
          </Text>

          <Text style={s.transactionMeta}>
            {item.category} · {item.date}
          </Text>
        </View>

        <View style={s.amountBox}>
          <Text
            style={[
              s.transactionAmount,
              { color: income ? "#26713D" : "#A52A2A" },
            ]}
          >
            {income ? "+" : "-"} {formatRupiah(item.amount)}
          </Text>

          <Ionicons
            name="chevron-forward"
            size={16}
            color={C.ink}
          />
        </View>
      </Pressable>
    );
  };

  return (
    <SafeAreaView style={s.screen}>
      <ScrollView
        contentContainerStyle={s.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={() => {
              void reload();
            }}
            tintColor={C.ink}
          />
        }
      >
        {/* TOP BAR */}
        <View style={s.topBar}>
          <View style={s.greetingBox}>
            <Text style={s.greeting}>
              HALO, SELAMAT DATANG!
            </Text>

            <Text style={s.name} numberOfLines={1}>
              {displayName} ✦
            </Text>
          </View>

          {/* NOTIFICATION AND PROFILE */}
          <View style={s.topActions}>
            <Pressable
              style={({ pressed }) => [
                s.notificationButton,
                pressed && s.pressed,
              ]}
              onPress={() => router.push("/notifikasi")}
              accessibilityRole="button"
              accessibilityLabel="Buka notifikasi"
            >
              <Ionicons
                name="notifications-outline"
                size={22}
                color={C.ink}
              />
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                s.profileButton,
                pressed && s.pressed,
              ]}
              onPress={() => router.push("/profile")}
              accessibilityRole="button"
              accessibilityLabel="Buka profil"
            >
              <Ionicons
                name="person-outline"
                size={22}
                color={C.ink}
              />
            </Pressable>
          </View>
        </View>

        {/* BALANCE CARD */}
        <View style={s.balanceCard}>
          <View style={s.balanceTop}>
            <View style={s.balanceTitleBox}>
              <Text style={s.smallTag}>
                MY FINANCE NOTE
              </Text>

              <Text style={s.balanceTitle}>
                Saldo Saat Ini
              </Text>
            </View>

            <Pressable
              onPress={() => setShowBalance((value) => !value)}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel={
                showBalance ? "Sembunyikan saldo" : "Tampilkan saldo"
              }
            >
              <Ionicons
                name={
                  showBalance
                    ? "eye-outline"
                    : "eye-off-outline"
                }
                size={22}
                color={C.ink}
              />
            </Pressable>
          </View>

          <View style={s.highlightStrip}>
            <Text style={s.balanceValue}>
              {showBalance
                ? formatRupiah(summary.balance)
                : "Rp ••••••••"}
            </Text>
          </View>

          <View style={s.doodleDecoration}>
            <Ionicons name="sparkles" size={21} color={C.ink} />
            <Ionicons name="wallet" size={58} color={C.ink} />
            <Ionicons name="star-outline" size={24} color={C.ink} />
          </View>

          <Text style={s.balanceFoot}>
            Uang teratur, pikiran lebih santai!
          </Text>
        </View>

        {/* INCOME AND EXPENSE */}
        <View style={s.summaryRow}>
          <View
            style={[
              s.summaryCard,
              { backgroundColor: C.green },
            ]}
          >
            <View style={s.summaryIcon}>
              <Ionicons
                name="arrow-down-circle"
                size={25}
                color={C.ink}
              />
            </View>

            <Text style={s.summaryLabel}>
              PEMASUKAN
            </Text>

            <Text style={s.summaryValue}>
              {formatRupiah(summary.totalIncome)}
            </Text>

            <Text style={s.summaryCaption}>
              Total uang masuk
            </Text>
          </View>

          <View
            style={[
              s.summaryCard,
              { backgroundColor: C.red },
            ]}
          >
            <View style={s.summaryIcon}>
              <Ionicons
                name="arrow-up-circle"
                size={25}
                color={C.ink}
              />
            </View>

            <Text style={s.summaryLabel}>
              PENGELUARAN
            </Text>

            <Text style={s.summaryValue}>
              {formatRupiah(summary.totalExpense)}
            </Text>

            <Text style={s.summaryCaption}>
              Total uang keluar
            </Text>
          </View>
        </View>

        {/* ADD TRANSACTION */}
        <Pressable
          style={({ pressed }) => [
            s.addButton,
            pressed && s.pressed,
          ]}
          onPress={() => router.push("/tambah")}
        >
          <View style={s.addIcon}>
            <Ionicons
              name="add"
              size={28}
              color={C.ink}
            />
          </View>

          <View style={{ flex: 1 }}>
            <Text style={s.addTitle}>
              Tambah Transaksi
            </Text>

            <Text style={s.addSubtitle}>
              Yuk, catat uang masuk atau keluar!
            </Text>
          </View>

          <Ionicons
            name="arrow-forward"
            size={22}
            color={C.ink}
          />
        </Pressable>

        {/* QUICK MENU */}
        <View style={s.menuHeader}>
          <View>
            <Text style={s.menuHeading}>
              MENU PENDUKUNG
            </Text>

            <Text style={s.menuSubtitle}>
              Fitur tambahan untuk kebutuhanmu
            </Text>
          </View>

          <Ionicons
            name="grid-outline"
            size={21}
            color={C.ink}
          />
        </View>

        <View style={s.quickRow}>
          <Pressable
            style={({ pressed }) => [
              s.quickCard,
              pressed && s.pressed,
            ]}
            onPress={() => router.push("/kurs")}
          >
            <View style={s.quickIconBlue}>
              <Ionicons
                name="swap-horizontal"
                size={25}
                color={C.ink}
              />
            </View>

            <Text style={s.quickText}>
              Kurs Mata Uang
            </Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              s.quickCard,
              pressed && s.pressed,
            ]}
            onPress={() => router.push("/lokasi")}
          >
            <View style={s.quickIconGreen}>
              <Ionicons
                name="location-outline"
                size={25}
                color={C.ink}
              />
            </View>

            <Text style={s.quickText}>
              Lokasi GPS
            </Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              s.quickCard,
              pressed && s.pressed,
            ]}
            onPress={() => router.push("/kamera")}
          >
            <View style={s.quickIconPurple}>
              <Ionicons
                name="camera-outline"
                size={25}
                color={C.ink}
              />
            </View>

            <Text style={s.quickText}>
              Kamera
            </Text>
          </Pressable>
        </View>

        {/* TRANSACTION LIST */}
        <View style={s.sectionHeader}>
          <View>
            <Text style={s.sectionTitle}>
              Catatan Keuangan
            </Text>

            <Text style={s.sectionSubtitle}>
              Aktivitas transaksi terbaru
            </Text>
          </View>

          <View style={s.receiptIcon}>
            <Ionicons
              name="receipt-outline"
              size={21}
              color={C.ink}
            />
          </View>
        </View>

        {/* ERROR */}
        {error ? (
          <View style={s.errorBox}>
            <Ionicons
              name="alert-circle-outline"
              size={18}
              color="#A52A2A"
            />

            <Text style={s.errorText}>
              {error}
            </Text>
          </View>
        ) : null}

        {/* FILTER */}
        <View style={s.filterRow}>
          {filters.map((f) => (
            <Pressable
              key={f.id}
              onPress={() => setFilter(f.id)}
              style={[
                s.filterChip,
                filter === f.id && s.filterActive,
              ]}
            >
              <Text
                style={[
                  s.filterText,
                  filter === f.id && s.filterTextActive,
                ]}
              >
                {f.label}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* TRANSACTIONS */}
        {loading && transactions.length === 0 ? (
          <View style={s.emptyCard}>
            <Text style={s.emptyText}>
              Memuat transaksi...
            </Text>
          </View>
        ) : visibleTransactions.length === 0 ? (
          <View style={s.emptyCard}>
            <Ionicons
              name="receipt-outline"
              size={36}
              color={C.ink}
            />

            <Text style={s.emptyTitle}>
              Belum ada catatan!
            </Text>

            <Text style={s.emptyText}>
              Transaksi kamu akan muncul di sini.
            </Text>
          </View>
        ) : (
          visibleTransactions.map(renderTransaction)
        )}

        {/* FOOTER */}
        <View style={s.footer}>
          <Text style={s.footerText}>
            FINANCEFLOW ✦ KEEP TRACK!
          </Text>

          <Pressable
            style={s.logout}
            onPress={confirmSignOut}
          >
            <Ionicons
              name="log-out-outline"
              size={17}
              color={C.ink}
            />

            <Text style={s.logoutText}>
              Keluar
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: C.background,
  },

  content: {
    padding: 18,
    paddingBottom: 30,
  },

  // TOP BAR
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 19,
  },

  greetingBox: {
    flex: 1,
    marginRight: 12,
  },

  greeting: {
    color: C.muted,
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1.3,
  },

  name: {
    color: C.ink,
    fontSize: 21,
    fontWeight: "900",
    marginTop: 5,
  },

  topActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  notificationButton: {
    width: 43,
    height: 43,
    borderWidth: 2,
    borderColor: C.ink,
    borderRadius: 13,
    backgroundColor: C.blue,
    justifyContent: "center",
    alignItems: "center",
  },

  profileButton: {
    width: 43,
    height: 43,
    borderWidth: 2,
    borderColor: C.ink,
    borderRadius: 13,
    backgroundColor: C.lime,
    justifyContent: "center",
    alignItems: "center",
    transform: [{ rotate: "4deg" }],
  },

  // BALANCE CARD
  balanceCard: {
    borderWidth: 2,
    borderColor: C.ink,
    borderRadius: 20,
    backgroundColor: C.surface,
    padding: 18,
    marginBottom: 15,
    shadowColor: C.ink,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },

  balanceTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  balanceTitleBox: {
    gap: 4,
  },

  smallTag: {
    color: C.muted,
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 1.5,
  },

  balanceTitle: {
    color: C.ink,
    fontWeight: "900",
    fontSize: 16,
  },

  highlightStrip: {
    alignSelf: "flex-start",
    backgroundColor: C.lime,
    paddingHorizontal: 9,
    paddingVertical: 5,
    marginTop: 17,
    borderWidth: 1.5,
    borderColor: C.ink,
    transform: [{ rotate: "-1deg" }],
  },

  balanceValue: {
    color: C.ink,
    fontSize: 25,
    fontWeight: "900",
  },

  doodleDecoration: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 28,
    marginTop: 16,
    marginBottom: 7,
  },

  balanceFoot: {
    color: C.muted,
    fontSize: 10,
    fontWeight: "700",
    textAlign: "center",
  },

  // SUMMARY
  summaryRow: {
    flexDirection: "row",
    gap: 11,
    marginBottom: 15,
  },

  summaryCard: {
    flex: 1,
    minWidth: 0,
    padding: 12,
    borderWidth: 1.7,
    borderColor: C.ink,
    borderRadius: 15,
    shadowColor: C.ink,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },

  summaryIcon: {
    marginBottom: 8,
  },

  summaryLabel: {
    color: C.ink,
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 0.7,
  },

  summaryValue: {
    color: C.ink,
    fontSize: 13,
    fontWeight: "900",
    marginTop: 8,
  },

  summaryCaption: {
    color: C.muted,
    fontSize: 9,
    marginTop: 4,
  },

  // ADD TRANSACTION
  addButton: {
    backgroundColor: C.lime,
    borderWidth: 2,
    borderColor: C.ink,
    borderRadius: 14,
    minHeight: 65,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    marginBottom: 23,
    shadowColor: C.ink,
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 3,
  },

  addIcon: {
    width: 39,
    height: 39,
    borderWidth: 1.5,
    borderColor: C.ink,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#ECFF9E",
  },

  addTitle: {
    color: C.ink,
    fontSize: 13,
    fontWeight: "900",
  },

  addSubtitle: {
    color: "#55594A",
    fontSize: 9,
    marginTop: 4,
  },

  // QUICK MENU
  menuHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 11,
  },

  menuHeading: {
    color: C.ink,
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 1.1,
  },

  menuSubtitle: {
    color: C.muted,
    fontSize: 9,
    marginTop: 4,
  },

  quickRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 25,
  },

  quickCard: {
    flex: 1,
    minWidth: 0,
    minHeight: 91,
    backgroundColor: C.surface,
    borderWidth: 1.7,
    borderColor: C.ink,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingHorizontal: 4,
    paddingVertical: 10,
    shadowColor: C.ink,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },

  quickIconBlue: {
    width: 39,
    height: 39,
    borderRadius: 11,
    backgroundColor: C.blue,
    borderWidth: 1,
    borderColor: C.ink,
    alignItems: "center",
    justifyContent: "center",
  },

  quickIconPurple: {
    width: 39,
    height: 39,
    borderRadius: 11,
    backgroundColor: C.purple,
    borderWidth: 1,
    borderColor: C.ink,
    alignItems: "center",
    justifyContent: "center",
  },

  quickIconGreen: {
    width: 39,
    height: 39,
    borderRadius: 11,
    backgroundColor: C.green,
    borderWidth: 1,
    borderColor: C.ink,
    alignItems: "center",
    justifyContent: "center",
  },

  quickText: {
    color: C.ink,
    fontSize: 9,
    fontWeight: "900",
    textAlign: "center",
  },

  // TRANSACTION SECTION
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 13,
  },

  sectionTitle: {
    color: C.ink,
    fontSize: 19,
    fontWeight: "900",
  },

  sectionSubtitle: {
    color: C.muted,
    fontSize: 10,
    marginTop: 3,
  },

  receiptIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: C.lime,
    borderWidth: 1.5,
    borderColor: C.ink,
    alignItems: "center",
    justifyContent: "center",
  },

  // ERROR
  errorBox: {
    backgroundColor: C.red,
    borderWidth: 1.5,
    borderColor: C.ink,
    padding: 10,
    borderRadius: 9,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  errorText: {
    color: "#7F1D1D",
    fontSize: 11,
    flex: 1,
  },

  // FILTER
  filterRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 13,
  },

  filterChip: {
    backgroundColor: C.surface,
    borderWidth: 1.5,
    borderColor: C.ink,
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 8,
  },

  filterActive: {
    backgroundColor: C.lime,
  },

  filterText: {
    color: C.ink,
    fontWeight: "700",
    fontSize: 10,
  },

  filterTextActive: {
    fontWeight: "900",
  },

  // TRANSACTION ITEMS
  transactionCard: {
    minHeight: 72,
    backgroundColor: C.surface,
    borderWidth: 1.6,
    borderColor: C.ink,
    borderRadius: 13,
    flexDirection: "row",
    alignItems: "center",
    padding: 11,
    marginBottom: 10,
    shadowColor: C.ink,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },

  transactionIcon: {
    width: 41,
    height: 41,
    borderWidth: 1.4,
    borderColor: C.ink,
    borderRadius: 11,
    justifyContent: "center",
    alignItems: "center",
  },

  transactionInfo: {
    flex: 1,
    marginLeft: 10,
    marginRight: 5,
  },

  transactionTitle: {
    color: C.ink,
    fontSize: 12,
    fontWeight: "900",
  },

  transactionMeta: {
    color: C.muted,
    fontSize: 9,
    marginTop: 5,
  },

  amountBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },

  transactionAmount: {
    fontSize: 10,
    fontWeight: "900",
  },

  // EMPTY STATE
  emptyCard: {
    padding: 26,
    borderRadius: 15,
    borderWidth: 1.7,
    borderColor: C.ink,
    backgroundColor: C.surface,
    alignItems: "center",
    marginBottom: 12,
  },

  emptyTitle: {
    color: C.ink,
    fontWeight: "900",
    marginTop: 10,
  },

  emptyText: {
    color: C.muted,
    fontSize: 10,
    textAlign: "center",
    marginTop: 6,
  },

  // FOOTER
  footer: {
    borderTopWidth: 1.5,
    borderColor: C.ink,
    marginTop: 16,
    paddingTop: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  footerText: {
    color: C.muted,
    fontSize: 8,
    fontWeight: "900",
  },

  logout: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },

  logoutText: {
    color: C.ink,
    fontSize: 10,
    fontWeight: "900",
  },

  pressed: {
    opacity: 0.7,
  },
});
