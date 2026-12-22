import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAuth } from "../context/AuthContext";
import { SketchTheme as C } from "../constants/sketchTheme";

type IconName = keyof typeof Ionicons.glyphMap;

function ProfileInfo({ icon, label, value }: { icon: IconName; label: string; value: string }) {
  return (
    <View style={s.infoRow}>
      <View style={s.infoIcon}>
        <Ionicons name={icon} size={19} color={C.ink} />
      </View>
      <View style={s.infoContent}>
        <Text style={s.infoLabel}>{label}</Text>
        <Text style={s.infoValue} numberOfLines={2}>{value}</Text>
      </View>
    </View>
  );
}

export default function ProfileScreen() {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const [loading, setLoading] = useState(false);

  const metadataName = user?.user_metadata?.full_name ?? user?.user_metadata?.display_name;
  const fullName =
    typeof metadataName === "string" && metadataName.trim()
      ? metadataName.trim()
      : user?.email?.split("@")[0] ?? "Pengguna FinanceFlow";

  const handleSignOut = () => {
    if (loading) return;

    Alert.alert(
      "Keluar dari akun?",
      "Kamu perlu login kembali untuk mengakses data keuanganmu.",
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Keluar",
          style: "destructive",
          onPress: async () => {
            try {
              setLoading(true);
              await signOut();
              router.replace("/login");
            } catch (error) {
              Alert.alert(
                "Logout gagal",
                error instanceof Error ? error.message : "Tidak dapat keluar dari akun."
              );
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={s.screen} edges={["bottom"]}>
      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        <View style={s.brandHeader}>
          <View style={s.brandTitleRow}>
            <Image source={require("../../assets/images/icon.png")} style={s.logo} resizeMode="contain" />
            <View>
              <Text style={s.brandName}>FINANCE<Text style={s.brandAccent}>FLOW</Text></Text>
              <Text style={s.brandTagline}>TRACK · PLAN · GROW</Text>
            </View>
          </View>
          <Text style={s.pageTitle}>Profil Saya</Text>
          <Text style={s.pageSubtitle}>Informasi akun FinanceFlow kamu.</Text>
        </View>

        <View style={s.profileCard}>
          <View style={s.avatar}>
            <Ionicons name="person" size={34} color={C.ink} />
          </View>
          <Text style={s.userName}>{fullName}</Text>
          <Text style={s.userEmail}>{user?.email ?? "Email tidak tersedia"}</Text>
          <View style={s.memberBadge}>
            <Ionicons name="shield-checkmark-outline" size={13} color="#26713D" />
            <Text style={s.memberBadgeText}>Akun terhubung</Text>
          </View>
        </View>

        <View style={s.sectionHeader}>
          <Text style={s.sectionTitle}>Informasi akun</Text>
          <Ionicons name="person-circle-outline" size={21} color={C.ink} />
        </View>

        <View style={s.infoCard}>
          <ProfileInfo icon="person-outline" label="NAMA LENGKAP" value={fullName} />
          <View style={s.divider} />
          <ProfileInfo icon="mail-outline" label="ALAMAT EMAIL" value={user?.email ?? "-"} />
          <View style={s.divider} />
          <ProfileInfo icon="key-outline" label="STATUS AKUN" value="Terdaftar melalui FinanceFlow" />
        </View>

        <Pressable
          style={({ pressed }) => [s.homeButton, pressed && s.pressed]}
          onPress={() => router.replace("/")}
        >
          <Ionicons name="home-outline" size={19} color={C.ink} />
          <Text style={s.homeButtonText}>Kembali ke Dashboard</Text>
          <Ionicons name="arrow-forward" size={18} color={C.ink} />
        </Pressable>

        <View style={s.logoutCard}>
          <View style={s.logoutInfo}>
            <View style={s.logoutIcon}>
              <Ionicons name="log-out-outline" size={21} color="#A52A2A" />
            </View>
            <View style={s.logoutTextBox}>
              <Text style={s.logoutTitle}>Keluar dari akun</Text>
              <Text style={s.logoutSubtitle}>Akhiri sesi penggunaan aplikasi.</Text>
            </View>
          </View>
          <Pressable
            style={({ pressed }) => [s.logoutButton, pressed && s.pressed, loading && s.disabled]}
            onPress={handleSignOut}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#A52A2A" />
            ) : (
              <>
                <Text style={s.logoutButtonText}>Logout</Text>
                <Ionicons name="arrow-forward" size={17} color="#A52A2A" />
              </>
            )}
          </Pressable>
        </View>

        <Text style={s.footer}>FINANCEFLOW ✦ KELOLA KEUANGAN LEBIH BAIK</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.background },
  content: { padding: 18, paddingBottom: 35 },
  brandHeader: { marginBottom: 19 },
  brandTitleRow: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 20 },
  logo: { width: 43, height: 43, borderRadius: 11, borderWidth: 1.3, borderColor: C.ink },
  brandName: { color: C.ink, fontSize: 17, fontWeight: "900" },
  brandAccent: { color: "#6D8A00" },
  brandTagline: { color: C.muted, fontSize: 7, fontWeight: "900", letterSpacing: 1.8, marginTop: 2 },
  pageTitle: { color: C.ink, fontSize: 25, fontWeight: "900" },
  pageSubtitle: { color: C.muted, fontSize: 11, marginTop: 4 },
  profileCard: { backgroundColor: C.surface, borderWidth: 2, borderColor: C.ink, borderRadius: 19, padding: 21, alignItems: "center", shadowColor: C.ink, shadowOffset: { width: 4, height: 4 }, shadowOpacity: 1, shadowRadius: 0, elevation: 4, marginBottom: 24 },
  avatar: { width: 76, height: 76, borderRadius: 24, backgroundColor: C.lime, borderWidth: 2, borderColor: C.ink, alignItems: "center", justifyContent: "center", marginBottom: 12 },
  userName: { color: C.ink, fontSize: 19, fontWeight: "900", textAlign: "center" },
  userEmail: { color: C.muted, fontSize: 11, marginTop: 5, textAlign: "center" },
  memberBadge: { flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: "#E6F5E9", borderRadius: 20, paddingHorizontal: 10, paddingVertical: 6, marginTop: 12 },
  memberBadgeText: { color: "#26713D", fontSize: 9, fontWeight: "800" },
  sectionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 11 },
  sectionTitle: { color: C.ink, fontSize: 16, fontWeight: "900" },
  infoCard: { backgroundColor: C.surface, borderWidth: 1.7, borderColor: C.ink, borderRadius: 16, paddingHorizontal: 14, marginBottom: 17 },
  infoRow: { flexDirection: "row", alignItems: "center", paddingVertical: 15, gap: 11 },
  infoIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: C.lime, borderWidth: 1, borderColor: C.ink, justifyContent: "center", alignItems: "center" },
  infoContent: { flex: 1 },
  infoLabel: { color: C.muted, fontSize: 8, fontWeight: "900", letterSpacing: 1.1, marginBottom: 4 },
  infoValue: { color: C.ink, fontSize: 12, fontWeight: "800" },
  divider: { height: 1, backgroundColor: "#EAE8DE" },
  homeButton: { minHeight: 51, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, borderWidth: 1.7, borderColor: C.ink, backgroundColor: C.lime, borderRadius: 12, marginBottom: 14, shadowColor: C.ink, shadowOffset: { width: 3, height: 3 }, shadowOpacity: 1, shadowRadius: 0, elevation: 3 },
  homeButtonText: { color: C.ink, fontSize: 11, fontWeight: "900", flex: 1, textAlign: "center" },
  logoutCard: { backgroundColor: C.surface, borderWidth: 1.5, borderColor: "#E8CACA", borderRadius: 15, padding: 14 },
  logoutInfo: { flexDirection: "row", alignItems: "center", gap: 10 },
  logoutIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: "#FFF0F0", alignItems: "center", justifyContent: "center" },
  logoutTextBox: { flex: 1 },
  logoutTitle: { color: C.ink, fontSize: 12, fontWeight: "900" },
  logoutSubtitle: { color: C.muted, fontSize: 10, marginTop: 4 },
  logoutButton: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, backgroundColor: "#FFF4F4", borderWidth: 1.3, borderColor: "#E8CACA", borderRadius: 10, minHeight: 42, marginTop: 13 },
  logoutButtonText: { color: "#A52A2A", fontSize: 11, fontWeight: "900" },
  footer: { textAlign: "center", color: C.muted, fontSize: 8, fontWeight: "900", letterSpacing: 1, marginTop: 23 },
  pressed: { opacity: 0.75 },
  disabled: { opacity: 0.6 },
});
