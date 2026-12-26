import { useEffect, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import ErrorMessage from "../components/ErrorMessage";
import Loading from "../components/Loading";
import { calculateSummary, formatRupiah } from "../constants/utils";
import { SketchTheme as C } from "../constants/sketchTheme";
import { useTransactions } from "../context/TransactionContext";
import { fetchExchangeRate } from "../services/exchangeService";
import type { ExchangeRate } from "../types/exchange";

const targets = ["USD", "EUR", "SGD", "JPY", "MYR"];

export default function Kurs() {
  const { transactions } = useTransactions();
  const balance = calculateSummary(transactions).balance;

  const [target, setTarget] = useState("USD");
  const [rate, setRate] = useState<ExchangeRate | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  // Ambil kurs saat layar dibuka, mata uang berubah, atau pengguna menekan refresh.
  // State hanya diperbarui setelah request asynchronous selesai.
  useEffect(() => {
    let isActive = true;

    fetchExchangeRate("IDR", target)
      .then((result) => {
        if (!isActive) return;

        setRate(result);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!isActive) return;

        setError(
          err instanceof Error
            ? err.message
            : "Terjadi kesalahan saat mengambil kurs."
        );
      })
      .finally(() => {
        if (isActive) {
          setLoading(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, [target, refreshKey]);

  // Perubahan state ini dipicu oleh interaksi pengguna, bukan dari effect.
  function handleSelectTarget(code: string) {
    if (code === target) return;

    setLoading(true);
    setError(null);
    setTarget(code);
  }

  function handleRefresh() {
    setLoading(true);
    setError(null);
    setRefreshKey((previous) => previous + 1);
  }

  const convertedBalance = rate ? balance * rate.rate : 0;
  const formattedConvertedBalance = new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(convertedBalance);

  return (
    <SafeAreaView style={s.screen} edges={["bottom"]}>
      <ScrollView
        contentContainerStyle={s.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={s.header}>
          <View style={s.headerIcon}>
            <Ionicons name="swap-horizontal" size={25} color={C.ink} />
          </View>
          <Text style={s.eyebrow}>FINANCEFLOW TOOLS</Text>
          <Text style={s.title}>Kurs Mata Uang</Text>
          <Text style={s.subtitle}>
            Lihat nilai saldo kamu dalam mata uang lain.
          </Text>
        </View>

        <View style={s.balanceCard}>
          <View style={s.cardTop}>
            <View style={s.cardIcon}>
              <Ionicons name="wallet-outline" size={20} color={C.ink} />
            </View>
            <Text style={s.cardTag}>SALDO UTAMA</Text>
          </View>
          <Text style={s.balanceLabel}>Saldo saat ini (IDR)</Text>
          <Text style={s.balanceValue}>{formatRupiah(balance)}</Text>
          <Text style={s.balanceNote}>
            Berdasarkan seluruh transaksi yang tersimpan.
          </Text>
        </View>

        <View style={s.sectionHeader}>
          <View>
            <Text style={s.sectionTitle}>Pilih mata uang</Text>
            <Text style={s.sectionSubtitle}>
              Rupiah akan dikonversi ke mata uang pilihan.
            </Text>
          </View>
          <Ionicons name="globe-outline" size={22} color={C.ink} />
        </View>

        <View style={s.currencyGrid}>
          {targets.map((code) => {
            const active = target === code;

            return (
              <Pressable
                key={code}
                onPress={() => handleSelectTarget(code)}
                style={({ pressed }) => [
                  s.currencyChip,
                  active && s.currencyChipActive,
                  pressed && s.pressed,
                ]}
              >
                <Text
                  style={[
                    s.currencyCode,
                    active && s.currencyCodeActive,
                  ]}
                >
                  {code}
                </Text>
                {active ? (
                  <Ionicons
                    name="checkmark-circle"
                    size={16}
                    color={C.ink}
                  />
                ) : null}
              </Pressable>
            );
          })}
        </View>

        {loading ? (
          <View style={s.stateCard}>
            <Loading message="Mengambil kurs terbaru..." />
          </View>
        ) : null}

        {error ? (
          <View style={s.stateCard}>
            <ErrorMessage message={error} onRetry={handleRefresh} />
          </View>
        ) : null}

        {!loading && !error && rate ? (
          <View style={s.resultCard}>
            <View style={s.resultHeader}>
              <View>
                <Text style={s.resultEyebrow}>HASIL KONVERSI</Text>
                <Text style={s.resultTitle}>Saldo setara</Text>
              </View>
              <View style={s.resultIcon}>
                <Ionicons name="trending-up" size={22} color={C.ink} />
              </View>
            </View>

            <Text style={s.convertedValue}>
              {formattedConvertedBalance} {rate.target}
            </Text>
            <View style={s.resultDivider} />
            <View style={s.rateRow}>
              <Text style={s.rateLabel}>Kurs referensi</Text>
              <Text style={s.rateValue}>
                1 {rate.target} = {formatRupiah(Math.round(1 / rate.rate))}
              </Text>
            </View>
            <View style={s.rateRow}>
              <Text style={s.rateLabel}>Tanggal data</Text>
              <Text style={s.rateValue}>{rate.date}</Text>
            </View>
            <Text style={s.disclaimer}>
              Nilai konversi merupakan estimasi berdasarkan kurs yang diterima
              dari layanan kurs.
            </Text>
          </View>
        ) : null}

        <Pressable
          style={({ pressed }) => [s.refreshButton, pressed && s.pressed]}
          onPress={handleRefresh}
          disabled={loading}
        >
          <Ionicons name="refresh-outline" size={18} color={C.ink} />
          <Text style={s.refreshText}>Perbarui kurs</Text>
        </Pressable>

        <Text style={s.footer}>FINANCEFLOW ✦ TRACK YOUR MONEY</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.background },
  content: { padding: 18, paddingBottom: 35 },
  header: { alignItems: "flex-start", marginBottom: 20 },
  headerIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: C.blue,
    borderWidth: 1.5,
    borderColor: C.ink,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 13,
  },
  eyebrow: {
    color: C.muted,
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 1.5,
  },
  title: { color: C.ink, fontSize: 25, fontWeight: "900", marginTop: 4 },
  subtitle: { color: C.muted, fontSize: 11, marginTop: 5, lineHeight: 17 },
  balanceCard: {
    backgroundColor: C.surface,
    borderWidth: 2,
    borderColor: C.ink,
    borderRadius: 18,
    padding: 17,
    marginBottom: 24,
    shadowColor: C.ink,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  cardIcon: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: C.lime,
    borderWidth: 1.2,
    borderColor: C.ink,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTag: {
    color: C.muted,
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 1.2,
  },
  balanceLabel: { color: C.muted, fontSize: 10, fontWeight: "700" },
  balanceValue: { color: C.ink, fontSize: 23, fontWeight: "900", marginTop: 5 },
  balanceNote: { color: C.muted, fontSize: 9, marginTop: 8 },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  sectionTitle: { color: C.ink, fontSize: 16, fontWeight: "900" },
  sectionSubtitle: { color: C.muted, fontSize: 9, marginTop: 4 },
  currencyGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 9,
    marginBottom: 18,
  },
  currencyChip: {
    minWidth: 77,
    flexGrow: 1,
    flexBasis: "28%",
    minHeight: 43,
    paddingHorizontal: 11,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: C.ink,
    backgroundColor: C.surface,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
  },
  currencyChipActive: { backgroundColor: C.lime },
  currencyCode: { color: C.ink, fontSize: 11, fontWeight: "800" },
  currencyCodeActive: { fontWeight: "900" },
  resultCard: {
    backgroundColor: C.surface,
    borderWidth: 2,
    borderColor: C.ink,
    borderRadius: 18,
    padding: 17,
    shadowColor: C.ink,
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 3,
  },
  resultHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  resultEyebrow: {
    color: C.muted,
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 1.2,
  },
  resultTitle: { color: C.ink, fontSize: 16, fontWeight: "900", marginTop: 4 },
  resultIcon: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: C.green,
    borderWidth: 1.2,
    borderColor: C.ink,
    alignItems: "center",
    justifyContent: "center",
  },
  convertedValue: {
    color: C.ink,
    fontSize: 25,
    fontWeight: "900",
    marginTop: 19,
    marginBottom: 17,
  },
  resultDivider: { height: 1, backgroundColor: "#EAE8DE", marginBottom: 13 },
  rateRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
    marginBottom: 10,
  },
  rateLabel: { color: C.muted, fontSize: 10 },
  rateValue: {
    color: C.ink,
    fontSize: 10,
    fontWeight: "900",
    textAlign: "right",
    flex: 1,
  },
  disclaimer: { color: C.muted, fontSize: 9, lineHeight: 15, marginTop: 5 },
  stateCard: {
    backgroundColor: C.surface,
    borderWidth: 1.5,
    borderColor: C.ink,
    borderRadius: 14,
    padding: 15,
    marginBottom: 15,
  },
  refreshButton: {
    minHeight: 47,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: C.lime,
    borderWidth: 1.5,
    borderColor: C.ink,
    borderRadius: 11,
    marginTop: 16,
  },
  refreshText: { color: C.ink, fontSize: 11, fontWeight: "900" },
  footer: {
    color: C.muted,
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 1.2,
    textAlign: "center",
    marginTop: 25,
  },
  pressed: { opacity: 0.75 },
});
