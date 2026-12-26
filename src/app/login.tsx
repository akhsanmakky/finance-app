import React, { useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { supabase } from "../lib/supabase";
import { SketchTheme as C } from "../constants/sketchTheme";

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleLogin = async () => {
    if (loading) return;

    if (!email.trim() || !password) {
      setErrorMessage("Email dan password wajib diisi.");
      return;
    }

    try {
      setLoading(true);
      setErrorMessage("");

      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });

      if (error) throw error;
      router.replace("/");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Gagal masuk ke akun."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={s.screen}>
      <KeyboardAvoidingView
        style={s.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={s.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={s.brand}>
            <Image
              source={require("../../assets/images/icon.png")}
              style={s.brandLogo}
              resizeMode="contain"
            />
            <View>
              <Text style={s.brandText}>
                FINANCE<Text style={s.brandAccent}>FLOW</Text>
              </Text>
              <Text style={s.brandTagline}>TRACK · PLAN · GROW</Text>
            </View>
          </View>

          <View style={s.hero}>
            <View style={s.heroTop}>
              <View style={s.heroIcon}>
                <Ionicons name="wallet-outline" size={26} color={C.ink} />
              </View>
              <View style={s.heroPill}>
                <Ionicons name="sparkles" size={13} color={C.ink} />
                <Text style={s.heroPillText}>LET&apos;S ORGANIZE</Text>
              </View>
            </View>

            <Text style={s.heroTitle}>
              Dompet sehat, hidup lebih hebat!
            </Text>
            <Text style={s.heroSubtitle}>
              Catat uang masuk dan keluar dengan cara yang lebih mudah dan teratur.
            </Text>
          </View>

          <View style={s.card}>
            <View style={s.cardHeading}>
              <Text style={s.cardTitle}>Halo, kembali!</Text>
              <View style={s.headingMark} />
            </View>
            <Text style={s.cardSubtitle}>
              Masuk ke akun FinanceFlow untuk melanjutkan.
            </Text>

            <Text style={s.label}>EMAIL</Text>
            <View style={s.inputBox}>
              <Ionicons name="mail-outline" size={19} color={C.ink} />
              <TextInput
                style={s.input}
                placeholder="nama@email.com"
                placeholderTextColor="#88877F"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                editable={!loading}
                returnKeyType="next"
              />
            </View>

            <Text style={s.label}>PASSWORD</Text>
            <View style={s.inputBox}>
              <Ionicons name="lock-closed-outline" size={19} color={C.ink} />
              <TextInput
                style={s.input}
                placeholder="Masukkan password"
                placeholderTextColor="#88877F"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                editable={!loading}
                returnKeyType="done"
                onSubmitEditing={() => void handleLogin()}
              />
              <Pressable
                onPress={() => setShowPassword((value) => !value)}
                hitSlop={10}
                disabled={loading}
              >
                <Ionicons
                  name={showPassword ? "eye-off-outline" : "eye-outline"}
                  size={20}
                  color={C.ink}
                />
              </Pressable>
            </View>

            {errorMessage ? (
              <View style={s.errorBox}>
                <Ionicons name="alert-circle-outline" size={18} color="#A52A2A" />
                <Text style={s.errorText}>{errorMessage}</Text>
              </View>
            ) : null}

            <Pressable
              style={({ pressed }) => [
                s.button,
                pressed && s.pressed,
                loading && s.disabled,
              ]}
              onPress={() => void handleLogin()}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color={C.ink} />
              ) : (
                <>
                  <Text style={s.buttonText}>MASUK SEKARANG</Text>
                  <Ionicons name="arrow-forward" size={19} color={C.ink} />
                </>
              )}
            </Pressable>

            <View style={s.footer}>
              <Text style={s.footerText}>Belum punya akun?</Text>
              <Pressable
                onPress={() => router.push("/register")}
                disabled={loading}
              >
                <Text style={s.link}>Daftar di sini</Text>
              </Pressable>
            </View>
          </View>

          <Text style={s.bottomText}>KELOLA KEUANGAN, HIDUP LEBIH BAIK ✦</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: C.background },
  content: { flexGrow: 1, justifyContent: "center", padding: 20, paddingVertical: 25 },
  brand: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 11, marginBottom: 22 },
  brandLogo: { width: 53, height: 53, borderRadius: 14, borderWidth: 1.5, borderColor: C.ink },
  brandText: { color: C.ink, fontSize: 22, fontWeight: "900", letterSpacing: 0.5 },
  brandAccent: { color: "#6D8A00" },
  brandTagline: { color: C.muted, fontSize: 8, fontWeight: "900", letterSpacing: 2, marginTop: 3 },
  hero: { backgroundColor: C.surface, borderWidth: 2, borderColor: C.ink, borderRadius: 20, padding: 17, marginBottom: 19, shadowColor: C.ink, shadowOffset: { width: 4, height: 4 }, shadowOpacity: 1, shadowRadius: 0, elevation: 4 },
  heroTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 17 },
  heroIcon: { width: 48, height: 48, borderRadius: 14, borderWidth: 1.5, borderColor: C.ink, backgroundColor: C.lime, justifyContent: "center", alignItems: "center" },
  heroPill: { flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: C.lime, borderWidth: 1, borderColor: C.ink, paddingHorizontal: 10, paddingVertical: 7, borderRadius: 20 },
  heroPillText: { color: C.ink, fontWeight: "900", fontSize: 8, letterSpacing: 0.7 },
  heroTitle: { color: C.ink, fontSize: 23, lineHeight: 29, fontWeight: "900", maxWidth: 300 },
  heroSubtitle: { color: C.muted, fontSize: 11, lineHeight: 18, marginTop: 8 },
  card: { backgroundColor: C.surface, borderWidth: 2, borderColor: C.ink, borderRadius: 19, padding: 19, shadowColor: C.ink, shadowOffset: { width: 4, height: 4 }, shadowOpacity: 1, shadowRadius: 0, elevation: 4 },
  cardHeading: { alignSelf: "flex-start" },
  cardTitle: { color: C.ink, fontSize: 22, fontWeight: "900" },
  headingMark: { position: "absolute", left: 2, right: 3, bottom: 1, height: 8, backgroundColor: C.lime, zIndex: -1 },
  cardSubtitle: { color: C.muted, fontSize: 11, marginTop: 8, marginBottom: 21 },
  label: { color: C.ink, fontSize: 10, fontWeight: "900", letterSpacing: 1.3, marginBottom: 8 },
  inputBox: { minHeight: 51, flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 13, backgroundColor: C.white, borderWidth: 1.6, borderColor: C.ink, borderRadius: 11, marginBottom: 16 },
  input: { flex: 1, color: C.ink, fontSize: 13, paddingVertical: 11 },
  errorBox: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: C.red, borderWidth: 1.4, borderColor: C.ink, borderRadius: 10, padding: 10, marginBottom: 14 },
  errorText: { flex: 1, color: "#7F1D1D", fontSize: 11, lineHeight: 16 },
  button: { minHeight: 53, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, backgroundColor: C.lime, borderWidth: 2, borderColor: C.ink, borderRadius: 12, shadowColor: C.ink, shadowOffset: { width: 3, height: 3 }, shadowOpacity: 1, shadowRadius: 0, elevation: 3 },
  buttonText: { color: C.ink, fontWeight: "900", fontSize: 12, letterSpacing: 0.5 },
  footer: { flexDirection: "row", justifyContent: "center", flexWrap: "wrap", gap: 5, marginTop: 20 },
  footerText: { color: C.muted, fontSize: 11 },
  link: { color: C.ink, fontSize: 11, fontWeight: "900" },
  bottomText: { color: C.muted, textAlign: "center", fontSize: 8, letterSpacing: 1.2, fontWeight: "900", marginTop: 22 },
  pressed: { opacity: 0.75, transform: [{ scale: 0.985 }] },
  disabled: { opacity: 0.6 },
});
