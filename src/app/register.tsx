
import React, { useState } from "react";
import {
  ActivityIndicator,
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

export default function RegisterScreen() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleRegister = async () => {
    if (loading) return;

    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      setErrorMessage("Semua kolom wajib diisi.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMessage("Format email tidak valid.");
      return;
    }

    if (password.length < 6) {
      setErrorMessage("Password minimal 6 karakter.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("Konfirmasi password tidak cocok.");
      return;
    }

    try {
      setLoading(true);
      setErrorMessage("");
      setSuccessMessage("");

      const { data, error } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          data: {
            full_name: name.trim(),
          },
        },
      });

      if (error) throw error;

      if (data.session) {
        router.replace("/");
      } else {
        setSuccessMessage(
          "Registrasi berhasil. Silakan login untuk melanjutkan."
        );
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Gagal membuat akun."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={s.screen}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={s.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Pressable
            style={s.back}
            onPress={() => router.replace("/login")}
            disabled={loading}
          >
            <Ionicons name="arrow-back" size={19} color={C.ink} />
            <Text style={s.backText}>Kembali ke login</Text>
          </Pressable>

          <View style={s.brand}>
            <View style={s.brandIcon}>
              <Ionicons name="wallet" size={26} color={C.ink} />
            </View>
            <Text style={s.brandText}>
              FINANCE<Text style={s.brandAccent}>FLOW</Text>
            </Text>
          </View>

          <View style={s.hero}>
            <View style={s.doodle}>
              <Ionicons name="sparkles" size={26} color={C.ink} />
              <Ionicons name="wallet" size={58} color={C.ink} />
              <Ionicons name="star" size={19} color={C.ink} />
            </View>

            <Text style={s.heroTitle}>
              Yuk, mulai{"\n"}
              <Text style={s.highlight}>atur uangmu!</Text>
            </Text>

            <Text style={s.heroSubtitle}>
              Satu langkah kecil menuju keuangan yang lebih teratur.
            </Text>
          </View>

          <View style={s.card}>
            <Text style={s.cardTitle}>Buat akun baru</Text>
            <View style={s.headingMark} />
            <Text style={s.cardSubtitle}>
              Lengkapi data diri untuk bergabung.
            </Text>

            <Text style={s.label}>NAMA LENGKAP</Text>
            <View style={s.inputBox}>
              <Ionicons name="person-outline" size={19} color={C.ink} />
              <TextInput
                style={s.input}
                placeholder="Nama lengkap kamu"
                placeholderTextColor="#88877F"
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
                editable={!loading}
              />
            </View>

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
              />
            </View>

            <Text style={s.label}>PASSWORD</Text>
            <View style={s.inputBox}>
              <Ionicons name="lock-closed-outline" size={19} color={C.ink} />
              <TextInput
                style={s.input}
                placeholder="Minimal 6 karakter"
                placeholderTextColor="#88877F"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                editable={!loading}
              />
              <Pressable onPress={() => setShowPassword(!showPassword)}>
                <Ionicons
                  name={showPassword ? "eye-off-outline" : "eye-outline"}
                  size={19}
                  color={C.ink}
                />
              </Pressable>
            </View>

            <Text style={s.label}>KONFIRMASI PASSWORD</Text>
            <View style={s.inputBox}>
              <Ionicons
                name="shield-checkmark-outline"
                size={19}
                color={C.ink}
              />
              <TextInput
                style={s.input}
                placeholder="Ulangi password"
                placeholderTextColor="#88877F"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                editable={!loading}
              />
            </View>

            {errorMessage ? (
              <View style={s.messageBox}>
                <Ionicons name="alert-circle" size={18} color="#B42318" />
                <Text style={s.errorText}>{errorMessage}</Text>
              </View>
            ) : null}

            {successMessage ? (
              <View style={s.successBox}>
                <Ionicons
                  name="checkmark-circle"
                  size={18}
                  color="#176B35"
                />
                <Text style={s.successText}>{successMessage}</Text>
              </View>
            ) : null}

            <Pressable
              style={({ pressed }) => [
                s.button,
                pressed && { opacity: 0.75, transform: [{ scale: 0.98 }] },
                loading && { opacity: 0.6 },
              ]}
              onPress={handleRegister}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color={C.ink} />
              ) : (
                <>
                  <Text style={s.buttonText}>DAFTAR SEKARANG</Text>
                  <Ionicons name="arrow-forward" size={19} color={C.ink} />
                </>
              )}
            </Pressable>

            <View style={s.footer}>
              <Text style={s.footerText}>Sudah punya akun?</Text>
              <Pressable
                onPress={() => router.replace("/login")}
                disabled={loading}
              >
                <Text style={s.link}>Login di sini</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.background },
  content: { flexGrow: 1, padding: 20, paddingVertical: 22 },
  back: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginBottom: 18,
    alignSelf: "flex-start",
  },
  backText: { color: C.ink, fontSize: 12, fontWeight: "800" },
  brand: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
    marginBottom: 20,
  },
  brandIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: C.ink,
    backgroundColor: C.lime,
    alignItems: "center",
    justifyContent: "center",
    transform: [{ rotate: "-5deg" }],
  },
  brandText: { color: C.ink, fontWeight: "900", fontSize: 21 },
  brandAccent: { color: "#6D8A00" },
  hero: {
    alignItems: "center",
    padding: 14,
    backgroundColor: C.surface,
    borderWidth: 2,
    borderColor: C.ink,
    borderRadius: 19,
    marginBottom: 20,
    shadowColor: C.ink,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  doodle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 17,
    marginVertical: 8,
  },
  heroTitle: {
    color: C.ink,
    fontSize: 27,
    fontWeight: "900",
    textAlign: "center",
    lineHeight: 34,
  },
  highlight: { backgroundColor: C.lime },
  heroSubtitle: {
    color: C.muted,
    fontSize: 12,
    textAlign: "center",
    marginTop: 8,
    lineHeight: 18,
  },
  card: {
    backgroundColor: C.surface,
    borderWidth: 2,
    borderColor: C.ink,
    borderRadius: 18,
    padding: 18,
    shadowColor: C.ink,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  cardTitle: { color: C.ink, fontSize: 21, fontWeight: "900" },
  headingMark: {
    position: "absolute",
    left: 21,
    top: 47,
    width: 120,
    height: 8,
    backgroundColor: C.lime,
    zIndex: -1,
  },
  cardSubtitle: {
    color: C.muted,
    fontSize: 11,
    marginTop: 7,
    marginBottom: 20,
  },
  label: {
    color: C.ink,
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1.2,
    marginBottom: 7,
  },
  inputBox: {
    minHeight: 49,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1.7,
    borderColor: C.ink,
    backgroundColor: C.white,
    marginBottom: 14,
  },
  input: { flex: 1, fontSize: 13, color: C.ink, paddingVertical: 11 },
  messageBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 10,
    borderRadius: 9,
    backgroundColor: C.red,
    borderWidth: 1.4,
    borderColor: C.ink,
    marginBottom: 13,
  },
  errorText: { flex: 1, color: "#7F1D1D", fontSize: 11 },
  successBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 10,
    borderRadius: 9,
    backgroundColor: C.green,
    borderWidth: 1.4,
    borderColor: C.ink,
    marginBottom: 13,
  },
  successText: { flex: 1, color: "#17512B", fontSize: 11 },
  button: {
    minHeight: 52,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: C.ink,
    backgroundColor: C.lime,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    shadowColor: C.ink,
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 3,
  },
  buttonText: { color: C.ink, fontSize: 12, fontWeight: "900" },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: 5,
    marginTop: 19,
  },
  footerText: { color: C.muted, fontSize: 11 },
  link: { color: C.ink, fontSize: 11, fontWeight: "900" },
});
