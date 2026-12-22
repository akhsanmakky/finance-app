
import React, { useEffect } from "react";

import {
  ActivityIndicator,
  View,
  StyleSheet,
  Platform,
} from "react-native";

import {
  Stack,
  Redirect,
  useSegments,
  useRouter,
} from "expo-router";

import * as Notifications from "expo-notifications";

import { AuthProvider, useAuth } from "../context/AuthContext";
import { TransactionProvider } from "../context/TransactionContext";

// ========================================
// KONFIGURASI NOTIFIKASI
// ========================================

// Notification handler hanya dijalankan di iOS dan Android.
if (Platform.OS !== "web") {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

// ========================================
// APP NAVIGATION
// ========================================

function AppNavigation() {
  const { user, isLoading } = useAuth();

  const segments = useSegments();
  const router = useRouter();

  const currentRoute = segments[0];

  // ========================================
  // NOTIFICATION LISTENER
  // ========================================

  useEffect(() => {
    // API expo-notifications native tidak tersedia di Web.
    if (Platform.OS === "web") {
      return;
    }

    let isActive = true;

    // Mengarahkan pengguna berdasarkan payload.
    function handleNotificationResponse(
      notification: Notifications.Notification
    ) {
      if (!isActive) return;

      const data = notification.request.content.data as Record<
        string,
        unknown
      >;

      // Membuka halaman detail transaksi.
      if (typeof data.transactionId === "string") {
        router.push({
          pathname: "/transaksi/[id]",
          params: {
            id: data.transactionId,
          },
        });
      }

      // Membuka halaman dashboard.
      else if (data.screen === "dashboard") {
        router.push("/");
      }

      // Membuka halaman notifikasi.
      else if (data.screen === "notifikasi") {
        router.push("/notifikasi");
      }

      // Membersihkan respons terakhir.
      void Notifications.clearLastNotificationResponseAsync().catch(
        (error) => {
          console.warn(
            "Gagal membersihkan respons notifikasi:",
            error
          );
        }
      );
    }

    // ========================================
    // COLD START
    // ========================================

    // Memeriksa apakah aplikasi dibuka dari notifikasi.
    try {
      const lastResponse =
        Notifications.getLastNotificationResponse();

      if (lastResponse?.notification) {
        handleNotificationResponse(lastResponse.notification);
      }
    } catch (error) {
      console.warn(
        "Gagal membaca respons notifikasi terakhir:",
        error
      );
    }

    // ========================================
    // FOREGROUND / BACKGROUND
    // ========================================

    // Mendengarkan ketika pengguna menekan notifikasi.
    const responseSubscription =
      Notifications.addNotificationResponseReceivedListener(
        (response) => {
          handleNotificationResponse(response.notification);
        }
      );

    // ========================================
    // CLEANUP
    // ========================================

    return () => {
      isActive = false;
      responseSubscription.remove();
    };
  }, [router]);

  // ========================================
  // AUTHENTICATION
  // ========================================

  const isAuthRoute =
    currentRoute === "login" ||
    currentRoute === "register";

  // Menampilkan loading ketika autentikasi diperiksa.
  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#202020" />
      </View>
    );
  }

  // Pengguna belum login.
  if (!user && !isAuthRoute) {
    return <Redirect href="/login" />;
  }

  // Pengguna sudah login.
  if (user && isAuthRoute) {
    return <Redirect href="/" />;
  }

  // ========================================
  // NAVIGATION STACK
  // ========================================

  const navigation = (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: "#F7F6EF",
        },
        headerTintColor: "#202020",
        headerTitleStyle: {
          fontWeight: "800",
        },
        headerShadowVisible: false,
        contentStyle: {
          backgroundColor: "#F7F6EF",
        },
      }}
    >
      <Stack.Screen
        name="login"
        options={{
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="register"
        options={{
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="index"
        options={{
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="tambah"
        options={{
          title: "Tambah Transaksi",
        }}
      />

      <Stack.Screen
        name="transaksi/[id]"
        options={{
          title: "Detail Transaksi",
        }}
      />

      <Stack.Screen
        name="kurs"
        options={{
          title: "Kurs Mata Uang",
        }}
      />

      <Stack.Screen
        name="profile"
        options={{
          title: "Profil Saya",
        }}
      />

      <Stack.Screen
        name="lokasi"
        options={{
          title: "Lokasi GPS",
        }}
      />

      <Stack.Screen
        name="kamera"
        options={{
          title: "Buka Kamera",
        }}
      />

      <Stack.Screen
        name="notifikasi"
        options={{
          title: "Pengaturan Notifikasi",
        }}
      />

      <Stack.Screen
        name="explore"
        options={{
          title: "Explore",
        }}
      />
    </Stack>
  );

  // ========================================
  // TRANSACTION PROVIDER
  // ========================================

  return user ? (
    <TransactionProvider>
      {navigation}
    </TransactionProvider>
  ) : (
    navigation
  );
}

// ========================================
// ROOT LAYOUT
// ========================================

export default function RootLayout() {
  return (
    <AuthProvider>
      <AppNavigation />
    </AuthProvider>
  );
}

// ========================================
// STYLES
// ========================================

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: "#F7F6EF",
    justifyContent: "center",
    alignItems: "center",
  },
});
