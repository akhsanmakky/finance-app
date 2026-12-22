
import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";
import { useState } from "react";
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

import { SketchTheme as C } from "../constants/sketchTheme";

export default function LokasiScreen() {
  // ==========================================
  // 1. LOCATION STATE
  // ==========================================

  const [location, setLocation] =
    useState<Location.LocationObject | null>(null);

  const [loading, setLoading] = useState(false);
  const [permissionStatus, setPermissionStatus] =
    useState<Location.PermissionStatus | null>(null);

  const [errorMessage, setErrorMessage] = useState("");

  // ==========================================
  // 2. GET CURRENT LOCATION
  // ==========================================

  const getLocation = async () => {
    if (loading) return;

    try {
      setLoading(true);
      setErrorMessage("");

      // Meminta izin lokasi saat aplikasi digunakan.
      const { status } =
        await Location.requestForegroundPermissionsAsync();

      setPermissionStatus(status);

      // Jika izin ditolak, tampilkan pesan.
      if (status !== "granted") {
        setLocation(null);

        setErrorMessage(
          "Akses lokasi ditolak. Izinkan aplikasi mengakses lokasi melalui pengaturan perangkat."
        );

        Alert.alert(
          "Izin lokasi diperlukan",
          "Silakan izinkan akses lokasi untuk menggunakan fitur GPS."
        );

        return;
      }

      // Mengambil lokasi perangkat saat ini.
      const currentLocation =
        await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

      // Simpan hasil lokasi ke state.
      setLocation(currentLocation);

      Alert.alert(
        "Lokasi berhasil ditemukan!",
        "Koordinat perangkat berhasil diambil."
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Tidak dapat mengambil lokasi perangkat."
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // 3. FORMAT ACCURACY
  // ==========================================

  const accuracyText =
    location?.coords.accuracy == null
      ? "Tidak tersedia"
      : `${Math.round(location.coords.accuracy)} meter`;

  // ==========================================
  // 4. MAIN RENDER
  // ==========================================

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* HEADER */}

        <View style={styles.header}>
          <View>
            <Text style={styles.tag}>FINANCEFLOW • DEVICE ACCESS</Text>
            <Text style={styles.title}>Lokasi Saya</Text>
            <Text style={styles.subtitle}>
              Temukan posisi perangkatmu melalui GPS.
            </Text>
          </View>

          <View style={styles.headerIcon}>
            <Ionicons name="navigate" size={27} color={C.ink} />
          </View>
        </View>

        {/* CARTOON MAP ILLUSTRATION */}

        <View style={styles.illustration}>
          <View style={styles.decorTopLeft}>
            <Ionicons name="sparkles" size={24} color={C.ink} />
          </View>

          <View style={styles.decorTopRight}>
            <Ionicons name="star-outline" size={24} color={C.ink} />
          </View>

          <View style={styles.mapCircle}>
            <View style={styles.mapRoadHorizontal} />
            <View style={styles.mapRoadVertical} />
            <View style={styles.mapRoadDiagonal} />

            <View style={styles.mapPin}>
              <Ionicons name="location" size={48} color={C.ink} />
            </View>
          </View>

          <View style={styles.illustrationLabel}>
            <Text style={styles.illustrationLabelText}>
              YOU ARE HERE!
            </Text>
          </View>

          <Text style={styles.illustrationCaption}>
            Every transaction has a place ✦
          </Text>
        </View>

        {/* PERMISSION STATUS */}

        <View style={styles.permissionCard}>
          <View style={styles.permissionIcon}>
            <Ionicons
              name="shield-checkmark-outline"
              size={23}
              color={C.ink}
            />
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.permissionTitle}>
              Location Permission
            </Text>

            <Text style={styles.permissionText}>
              {permissionStatus === "granted"
                ? "Izin lokasi sudah diberikan."
                : permissionStatus === "denied"
                ? "Izin lokasi belum diberikan."
                : "Aplikasi akan meminta izin lokasi saat tombol ditekan."}
            </Text>
          </View>

          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor:
                  permissionStatus === "granted"
                    ? C.green
                    : permissionStatus === "denied"
                    ? C.red
                    : C.limeSoft,
              },
            ]}
          >
            <Text style={styles.statusText}>
              {permissionStatus === "granted"
                ? "GRANTED"
                : permissionStatus === "denied"
                ? "DENIED"
                : "PENDING"}
            </Text>
          </View>
        </View>

        {/* GET LOCATION BUTTON */}

        <Pressable
          style={({ pressed }) => [
            styles.locationButton,
            pressed && styles.buttonPressed,
            loading && styles.buttonDisabled,
          ]}
          onPress={getLocation}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={C.ink} size="small" />
          ) : (
            <Ionicons
              name="locate"
              size={23}
              color={C.ink}
            />
          )}

          <Text style={styles.locationButtonText}>
            {loading ? "Mencari lokasi..." : "AMBIL LOKASI SEKARANG"}
          </Text>

          {!loading && (
            <Ionicons
              name="arrow-forward"
              size={20}
              color={C.ink}
            />
          )}
        </Pressable>

        {/* ERROR MESSAGE */}

        {errorMessage ? (
          <View style={styles.errorCard}>
            <Ionicons
              name="alert-circle-outline"
              size={21}
              color="#A52A2A"
            />

            <Text style={styles.errorText}>
              {errorMessage}
            </Text>
          </View>
        ) : null}

        {/* LOCATION DETAILS */}

        <View style={styles.dataCard}>
          <View style={styles.dataHeader}>
            <Text style={styles.dataTitle}>
              Catatan Koordinat
            </Text>

            <View style={styles.liveBadge}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>
                GPS DATA
              </Text>
            </View>
          </View>

          {location ? (
            <>
              <View style={styles.coordinateBox}>
                <View style={styles.coordinateIcon}>
                  <Ionicons
                    name="navigate-outline"
                    size={23}
                    color={C.ink}
                  />
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={styles.coordinateLabel}>
                    LATITUDE
                  </Text>

                  <Text style={styles.coordinateValue}>
                    {location.coords.latitude.toFixed(6)}°
                  </Text>
                </View>
              </View>

              <View style={styles.separator} />

              <View style={styles.coordinateBox}>
                <View style={styles.coordinateIcon}>
                  <Ionicons
                    name="compass-outline"
                    size={23}
                    color={C.ink}
                  />
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={styles.coordinateLabel}>
                    LONGITUDE
                  </Text>

                  <Text style={styles.coordinateValue}>
                    {location.coords.longitude.toFixed(6)}°
                  </Text>
                </View>
              </View>

              <View style={styles.separator} />

              <View style={styles.coordinateBox}>
                <View style={styles.coordinateIcon}>
                  <Ionicons
                    name="scan-outline"
                    size={23}
                    color={C.ink}
                  />
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={styles.coordinateLabel}>
                    ACCURACY
                  </Text>

                  <Text style={styles.coordinateValue}>
                    {accuracyText}
                  </Text>
                </View>
              </View>

              <View style={styles.successNote}>
                <Ionicons
                  name="checkmark-circle"
                  size={18}
                  color="#226B36"
                />
                <Text style={styles.successText}>
                  Koordinat perangkat berhasil diperoleh.
                </Text>
              </View>
            </>
          ) : (
            <View style={styles.emptyLocation}>
              <Ionicons
                name="map-outline"
                size={38}
                color={C.ink}
              />

              <Text style={styles.emptyTitle}>
                Belum ada lokasi
              </Text>

              <Text style={styles.emptyText}>
                Tekan tombol di atas untuk mengambil koordinat GPS.
              </Text>
            </View>
          )}
        </View>

        {/* PRIVACY NOTE */}

        <View style={styles.privacyNote}>
          <Ionicons
            name="information-circle-outline"
            size={19}
            color={C.ink}
          />

          <Text style={styles.privacyText}>
            Lokasi hanya diambil ketika kamu menekan tombol.
            Aplikasi tidak melakukan pelacakan lokasi di latar belakang.
          </Text>
        </View>

        <Text style={styles.footer}>
          FINANCEFLOW ✦ LOCATION ACCESS DEMO
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

// ==========================================
// 5. STYLESHEET
// ==========================================

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: C.background,
  },

  content: {
    padding: 19,
    paddingBottom: 35,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 19,
  },

  tag: {
    color: C.muted,
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 1.1,
  },

  title: {
    color: C.ink,
    fontSize: 27,
    fontWeight: "900",
    marginTop: 5,
  },

  subtitle: {
    color: C.muted,
    fontSize: 11,
    marginTop: 5,
  },

  headerIcon: {
    width: 46,
    height: 46,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: C.ink,
    backgroundColor: C.lime,
    justifyContent: "center",
    alignItems: "center",
    transform: [{ rotate: "5deg" }],
  },

  illustration: {
    minHeight: 220,
    backgroundColor: C.surface,
    borderWidth: 2,
    borderColor: C.ink,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
    overflow: "hidden",
    shadowColor: C.ink,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },

  decorTopLeft: {
    position: "absolute",
    top: 15,
    left: 22,
  },

  decorTopRight: {
    position: "absolute",
    top: 19,
    right: 25,
  },

  mapCircle: {
    width: 145,
    height: 125,
    borderRadius: 70,
    borderWidth: 2,
    borderColor: C.ink,
    backgroundColor: C.limeSoft,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },

  mapRoadHorizontal: {
    position: "absolute",
    width: "130%",
    height: 13,
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: C.ink,
    transform: [{ rotate: "-12deg" }],
  },

  mapRoadVertical: {
    position: "absolute",
    width: 12,
    height: "140%",
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: C.ink,
    transform: [{ rotate: "27deg" }],
  },

  mapRoadDiagonal: {
    position: "absolute",
    width: "125%",
    height: 8,
    backgroundColor: C.lime,
    borderWidth: 1,
    borderColor: C.ink,
    transform: [{ rotate: "35deg" }],
  },

  mapPin: {
    backgroundColor: C.lime,
    borderWidth: 2,
    borderColor: C.ink,
    borderRadius: 30,
    padding: 7,
    zIndex: 2,
  },

  illustrationLabel: {
    position: "absolute",
    bottom: 36,
    right: 22,
    backgroundColor: C.lime,
    borderWidth: 1.5,
    borderColor: C.ink,
    paddingHorizontal: 8,
    paddingVertical: 5,
    transform: [{ rotate: "4deg" }],
  },

  illustrationLabelText: {
    color: C.ink,
    fontWeight: "900",
    fontSize: 9,
  },

  illustrationCaption: {
    color: C.muted,
    fontSize: 10,
    fontWeight: "700",
    marginTop: 12,
  },

  permissionCard: {
    backgroundColor: C.surface,
    borderWidth: 1.7,
    borderColor: C.ink,
    borderRadius: 14,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 14,
  },

  permissionIcon: {
    width: 39,
    height: 39,
    backgroundColor: C.blue,
    borderWidth: 1.4,
    borderColor: C.ink,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },

  permissionTitle: {
    color: C.ink,
    fontSize: 11,
    fontWeight: "900",
  },

  permissionText: {
    color: C.muted,
    fontSize: 9,
    lineHeight: 14,
    marginTop: 4,
  },

  statusBadge: {
    borderWidth: 1,
    borderColor: C.ink,
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 5,
  },

  statusText: {
    color: C.ink,
    fontSize: 8,
    fontWeight: "900",
  },

  locationButton: {
    minHeight: 56,
    backgroundColor: C.lime,
    borderWidth: 2,
    borderColor: C.ink,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    gap: 10,
    marginBottom: 15,
    shadowColor: C.ink,
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 3,
  },

  locationButtonText: {
    color: C.ink,
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 0.5,
  },

  buttonPressed: {
    opacity: 0.75,
  },

  buttonDisabled: {
    opacity: 0.6,
  },

  errorCard: {
    backgroundColor: C.red,
    borderWidth: 1.5,
    borderColor: C.ink,
    borderRadius: 11,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginBottom: 15,
  },

  errorText: {
    color: "#7F1D1D",
    fontSize: 11,
    flex: 1,
    lineHeight: 17,
  },

  dataCard: {
    backgroundColor: C.surface,
    borderWidth: 2,
    borderColor: C.ink,
    borderRadius: 18,
    padding: 16,
    shadowColor: C.ink,
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 3,
  },

  dataHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 17,
  },

  dataTitle: {
    color: C.ink,
    fontSize: 16,
    fontWeight: "900",
  },

  liveBadge: {
    backgroundColor: C.lime,
    borderWidth: 1,
    borderColor: C.ink,
    borderRadius: 7,
    paddingHorizontal: 7,
    paddingVertical: 5,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },

  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 5,
    backgroundColor: "#27823B",
  },

  liveText: {
    color: C.ink,
    fontSize: 8,
    fontWeight: "900",
  },

  coordinateBox: {
    minHeight: 55,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  coordinateIcon: {
    width: 39,
    height: 39,
    borderRadius: 11,
    backgroundColor: C.limeSoft,
    borderWidth: 1.4,
    borderColor: C.ink,
    justifyContent: "center",
    alignItems: "center",
  },

  coordinateLabel: {
    color: C.muted,
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1.1,
  },

  coordinateValue: {
    color: C.ink,
    fontSize: 16,
    fontWeight: "900",
    marginTop: 4,
  },

  separator: {
    height: 1,
    backgroundColor: "#D8D7CE",
    marginVertical: 8,
  },

  successNote: {
    backgroundColor: C.green,
    borderWidth: 1,
    borderColor: C.ink,
    borderRadius: 9,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 10,
    marginTop: 15,
  },

  successText: {
    color: "#17512B",
    fontSize: 10,
    fontWeight: "700",
    flex: 1,
  },

  emptyLocation: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 28,
  },

  emptyTitle: {
    color: C.ink,
    fontWeight: "900",
    fontSize: 14,
    marginTop: 10,
  },

  emptyText: {
    color: C.muted,
    textAlign: "center",
    fontSize: 10,
    lineHeight: 17,
    marginTop: 6,
  },

  privacyNote: {
    marginTop: 15,
    backgroundColor: "#E8E6D9",
    borderWidth: 1.3,
    borderColor: C.ink,
    borderRadius: 10,
    padding: 11,
    flexDirection: "row",
    gap: 9,
    alignItems: "center",
  },

  privacyText: {
    flex: 1,
    color: C.ink,
    fontSize: 9,
    lineHeight: 15,
  },

  footer: {
    color: C.muted,
    textAlign: "center",
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 1,
    marginTop: 20,
  },
});
