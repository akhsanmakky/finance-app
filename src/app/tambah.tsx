
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import * as DocumentPicker from "expo-document-picker";
import * as Haptics from "expo-haptics";

import type { Category, TransactionType } from "../constants/types";
import { SketchTheme as C } from "../constants/sketchTheme";
import { useTransactions } from "../context/TransactionContext";

type IconName = keyof typeof Ionicons.glyphMap;

const categories: {
  id: Category;
  label: string;
  icon: IconName;
  color: string;
}[] = [
  { id: "makan", label: "Makanan", icon: "fast-food-outline", color: "#FFE3C2" },
  { id: "transport", label: "Transportasi", icon: "car-outline", color: "#DFEAFF" },
  { id: "belanja", label: "Belanja", icon: "cart-outline", color: "#F0E3FF" },
  { id: "tagihan", label: "Tagihan", icon: "receipt-outline", color: "#FFE1E1" },
  { id: "gaji", label: "Gaji", icon: "wallet-outline", color: "#DDF5DE" },
  { id: "lainnya", label: "Lainnya", icon: "grid-outline", color: "#F0F0E8" },
];

const types: {
  id: TransactionType;
  label: string;
  description: string;
  icon: IconName;
}[] = [
  {
    id: "income",
    label: "Pemasukan",
    description: "Uang masuk",
    icon: "arrow-down-circle-outline",
  },
  {
    id: "expense",
    label: "Pengeluaran",
    description: "Uang keluar",
    icon: "arrow-up-circle-outline",
  },
];

function formatFileSize(size?: number) {
  if (size === undefined) return "Ukuran tidak diketahui";
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(2)} KB`;
  }
  return `${(size / (1024 * 1024)).toFixed(2)} MB`;
}

function formatAmount(value: string) {
  const number = Number(value);

  if (!value.trim() || !Number.isFinite(number) || number <= 0) {
    return "Rp 0";
  }

  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(number);
}

export default function Tambah() {
  const router = useRouter();
  const { addTransaction } = useTransactions();

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState<TransactionType>("expense");
  const [category, setCategory] = useState<Category>("lainnya");

  const [pickedDocument, setPickedDocument] =
    useState<DocumentPicker.DocumentPickerAsset | null>(null);

  const [isPicking, setIsPicking] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const income = type === "income";

  const handlePickDocument = async () => {
    if (isPicking || isSaving) return;

    try {
      setIsPicking(true);

      const result = await DocumentPicker.getDocumentAsync({
        type: ["image/*", "application/pdf"],
        multiple: false,
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;

      const asset = result.assets[0];

      if (!asset) {
        Alert.alert("Dokumen tidak ditemukan");
        return;
      }

      setPickedDocument(asset);

      void Haptics.selectionAsync().catch(() => undefined);
    } catch (error) {
      Alert.alert(
        "Gagal memilih dokumen",
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat memilih dokumen."
      );
    } finally {
      setIsPicking(false);
    }
  };

  const handleSave = async () => {
    if (isSaving) return;

    const amountNumber = Number(amount);

    if (
      title.trim() === "" ||
      amount.trim() === "" ||
      !Number.isFinite(amountNumber) ||
      amountNumber <= 0
    ) {
      Alert.alert(
        "Data belum lengkap",
        "Isi judul dan nominal dengan angka lebih dari 0."
      );
      return;
    }

    try {
      setIsSaving(true);

      const note = pickedDocument
        ? `Bukti transaksi: ${pickedDocument.name} | ${
            pickedDocument.mimeType ?? "MIME type tidak diketahui"
          } | ${formatFileSize(pickedDocument.size)}`
        : undefined;

      await addTransaction({
        title: title.trim(),
        amount: amountNumber,
        type,
        category,
        date: new Date().toISOString().slice(0, 10),
        note,
      });

      void Haptics.notificationAsync(
        Haptics.NotificationFeedbackType.Success
      ).catch(() => undefined);

      router.back();
    } catch (error) {
      Alert.alert(
        "Gagal menyimpan transaksi",
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat menyimpan transaksi."
      );

      void Haptics.notificationAsync(
        Haptics.NotificationFeedbackType.Error
      ).catch(() => undefined);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SafeAreaView style={s.screen} edges={["bottom"]}>
      <KeyboardAvoidingView
        style={s.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={s.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* HEADER */}
          <View style={s.header}>
            <View style={s.headerIcon}>
              <Ionicons name="wallet-outline" size={25} color={C.ink} />
            </View>

            <View style={s.headerInfo}>
              <Text style={s.eyebrow}>FINANCEFLOW</Text>
              <Text style={s.heading}>Tambah Transaksi</Text>
              <Text style={s.headerSubtitle}>
                Catat aktivitas keuanganmu hari ini.
              </Text>
            </View>
          </View>

          {/* AMOUNT CARD */}
          <View style={s.amountCard}>
            <View style={s.amountTop}>
              <Text style={s.amountLabel}>NOMINAL TRANSAKSI</Text>
              <Ionicons
                name="cash-outline"
                size={23}
                color={C.ink}
              />
            </View>

            <Text style={s.amountPreview}>
              {formatAmount(amount)}
            </Text>

            <Text style={s.amountHint}>
              Masukkan nominal tanpa titik atau koma.
            </Text>

            <View style={s.amountDivider} />

            <View style={s.amountFooter}>
              <Ionicons
                name="information-circle-outline"
                size={16}
                color={C.muted}
              />
              <Text style={s.amountFooterText}>
                Pastikan nominal sudah benar sebelum menyimpan.
              </Text>
            </View>
          </View>

          {/* TRANSACTION TYPE */}
          <View style={s.section}>
            <View style={s.sectionHeading}>
              <Text style={s.sectionTitle}>Jenis Transaksi</Text>
              <Text style={s.required}>WAJIB</Text>
            </View>

            <View style={s.typeRow}>
              {types.map((item) => {
                const active = type === item.id;
                const activeColor =
                  item.id === "income" ? C.green : C.red;

                return (
                  <Pressable
                    key={item.id}
                    onPress={() => setType(item.id)}
                    disabled={isSaving}
                    style={[
                      s.typeCard,
                      active && {
                        backgroundColor: activeColor,
                        borderColor: C.ink,
                      },
                    ]}
                  >
                    <View
                      style={[
                        s.typeIcon,
                        {
                          backgroundColor: active
                            ? "#FFFFFF"
                            : "#F2F1E9",
                        },
                      ]}
                    >
                      <Ionicons
                        name={item.icon}
                        size={25}
                        color={C.ink}
                      />
                    </View>

                    <View style={s.typeInfo}>
                      <Text style={s.typeTitle}>{item.label}</Text>
                      <Text style={s.typeDescription}>
                        {item.description}
                      </Text>
                    </View>

                    <Ionicons
                      name={
                        active
                          ? "checkmark-circle"
                          : "ellipse-outline"
                      }
                      size={21}
                      color={C.ink}
                    />
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* TRANSACTION INFORMATION */}
          <View style={s.section}>
            <View style={s.sectionHeading}>
              <Text style={s.sectionTitle}>Informasi Transaksi</Text>
              <Text style={s.required}>WAJIB</Text>
            </View>

            <Text style={s.label}>Nama transaksi</Text>
            <View style={s.inputBox}>
              <View style={s.inputIcon}>
                <Ionicons
                  name="create-outline"
                  size={19}
                  color={C.ink}
                />
              </View>

              <TextInput
                style={s.input}
                placeholder="Contoh: Makan siang"
                placeholderTextColor="#99978F"
                value={title}
                onChangeText={setTitle}
                editable={!isSaving}
                returnKeyType="next"
                maxLength={80}
              />
            </View>

            <Text style={s.label}>Nominal (Rupiah)</Text>
            <View style={s.inputBox}>
              <View style={s.inputIcon}>
                <Text style={s.rupiahIcon}>Rp</Text>
              </View>

              <TextInput
                style={s.input}
                placeholder="Contoh: 50000"
                placeholderTextColor="#99978F"
                keyboardType="numeric"
                value={amount}
                onChangeText={setAmount}
                editable={!isSaving}
              />
            </View>

            <Text style={s.label}>Kategori transaksi</Text>
            <View style={s.categoryGrid}>
              {categories.map((item) => {
                const active = category === item.id;

                return (
                  <Pressable
                    key={item.id}
                    onPress={() => setCategory(item.id)}
                    disabled={isSaving}
                    style={[
                      s.categoryCard,
                      active && s.categoryCardActive,
                    ]}
                  >
                    <View
                      style={[
                        s.categoryIcon,
                        { backgroundColor: item.color },
                      ]}
                    >
                      <Ionicons
                        name={item.icon}
                        size={22}
                        color={C.ink}
                      />
                    </View>

                    <Text
                      style={[
                        s.categoryText,
                        active && s.categoryTextActive,
                      ]}
                    >
                      {item.label}
                    </Text>

                    {active && (
                      <View style={s.categoryCheck}>
                        <Ionicons
                          name="checkmark"
                          size={11}
                          color="#FFFFFF"
                        />
                      </View>
                    )}
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* ATTACHMENT */}
          <View style={s.section}>
            <View style={s.sectionHeading}>
              <Text style={s.sectionTitle}>Bukti Transaksi</Text>
              <Text style={s.optional}>OPSIONAL</Text>
            </View>

            <Text style={s.sectionDescription}>
              Lampirkan foto struk atau dokumen PDF sebagai bukti.
            </Text>

            {!pickedDocument ? (
              <Pressable
                style={({ pressed }) => [
                  s.uploadCard,
                  pressed && s.pressed,
                  (isPicking || isSaving) && s.disabled,
                ]}
                onPress={handlePickDocument}
                disabled={isPicking || isSaving}
              >
                <View style={s.uploadIcon}>
                  {isPicking ? (
                    <ActivityIndicator color={C.ink} />
                  ) : (
                    <Ionicons
                      name="cloud-upload-outline"
                      size={29}
                      color={C.ink}
                    />
                  )}
                </View>

                <Text style={s.uploadTitle}>
                  {isPicking
                    ? "Sedang memilih dokumen..."
                    : "Pilih bukti transaksi"}
                </Text>

                <Text style={s.uploadSubtitle}>
                  Format foto atau PDF
                </Text>

                {!isPicking && (
                  <View style={s.uploadButton}>
                    <Ionicons
                      name="add"
                      size={17}
                      color={C.ink}
                    />
                    <Text style={s.uploadButtonText}>
                      Pilih File
                    </Text>
                  </View>
                )}
              </Pressable>
            ) : (
              <View style={s.documentCard}>
                <View style={s.documentIcon}>
                  <Ionicons
                    name={
                      pickedDocument.mimeType === "application/pdf"
                        ? "document-text-outline"
                        : "image-outline"
                    }
                    size={25}
                    color={C.ink}
                  />
                </View>

                <View style={s.documentInfo}>
                  <Text style={s.documentTitle} numberOfLines={1}>
                    {pickedDocument.name}
                  </Text>
                  <Text style={s.documentMeta}>
                    {formatFileSize(pickedDocument.size)} ·{" "}
                    {pickedDocument.mimeType ?? "File"}
                  </Text>
                </View>

                <Pressable
                  onPress={() => setPickedDocument(null)}
                  disabled={isSaving}
                  style={s.removeDocument}
                  accessibilityLabel="Hapus dokumen"
                >
                  <Ionicons
                    name="trash-outline"
                    size={19}
                    color="#B42318"
                  />
                </Pressable>
              </View>
            )}

            <View style={s.notice}>
              <Ionicons
                name="information-circle-outline"
                size={17}
                color="#64748B"
              />
              <Text style={s.noticeText}>
                Saat ini aplikasi menyimpan metadata bukti transaksi.
                File fisik belum diunggah ke Supabase Storage.
              </Text>
            </View>
          </View>

          {/* SUMMARY */}
          <View style={s.summaryCard}>
            <View style={s.summaryHeader}>
              <Ionicons
                name="clipboard-outline"
                size={20}
                color={C.ink}
              />
              <Text style={s.summaryTitle}>Ringkasan</Text>
            </View>

            <View style={s.summaryRow}>
              <Text style={s.summaryLabel}>Jenis</Text>
              <Text style={s.summaryValue}>
                {income ? "Pemasukan" : "Pengeluaran"}
              </Text>
            </View>

            <View style={s.summaryRow}>
              <Text style={s.summaryLabel}>Kategori</Text>
              <Text style={s.summaryValue}>
                {categories.find((item) => item.id === category)?.label}
              </Text>
            </View>

            <View style={s.summaryDivider} />

            <View style={s.summaryRow}>
              <Text style={s.summaryTotalLabel}>Total transaksi</Text>
              <Text style={s.summaryTotalValue}>
                {formatAmount(amount)}
              </Text>
            </View>
          </View>

          {/* SAVE BUTTON */}
          <Pressable
            style={({ pressed }) => [
              s.saveButton,
              pressed && s.pressed,
              isSaving && s.disabled,
            ]}
            onPress={handleSave}
            disabled={isSaving || isPicking}
          >
            {isSaving ? (
              <>
                <ActivityIndicator color={C.ink} />
                <Text style={s.saveButtonText}>Menyimpan...</Text>
              </>
            ) : (
              <>
                <Ionicons
                  name="checkmark-circle-outline"
                  size={22}
                  color={C.ink}
                />
                <Text style={s.saveButtonText}>
                  Simpan Transaksi
                </Text>
                <Ionicons
                  name="arrow-forward"
                  size={20}
                  color={C.ink}
                />
              </>
            )}
          </Pressable>

          <Pressable
            style={s.cancelButton}
            onPress={() => router.back()}
            disabled={isSaving}
          >
            <Text style={s.cancelButtonText}>Batal</Text>
          </Pressable>

          <Text style={s.footer}>
            FINANCEFLOW ✦ CATAT KEUANGANMU
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  flex: {
    flex: 1,
  },

  screen: {
    flex: 1,
    backgroundColor: C.background,
  },

  content: {
    padding: 18,
    paddingBottom: 40,
  },

  pressed: {
    opacity: 0.7,
  },

  disabled: {
    opacity: 0.55,
  },

  // HEADER
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    marginBottom: 20,
  },

  headerIcon: {
    width: 52,
    height: 52,
    borderRadius: 15,
    backgroundColor: C.lime,
    borderWidth: 2,
    borderColor: C.ink,
    alignItems: "center",
    justifyContent: "center",
    transform: [{ rotate: "-4deg" }],
  },

  headerInfo: {
    flex: 1,
  },

  eyebrow: {
    color: C.muted,
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1.5,
  },

  heading: {
    color: C.ink,
    fontSize: 21,
    fontWeight: "900",
    marginTop: 3,
  },

  headerSubtitle: {
    color: C.muted,
    fontSize: 10,
    marginTop: 4,
  },

  // AMOUNT
  amountCard: {
    backgroundColor: C.lime,
    borderWidth: 2,
    borderColor: C.ink,
    borderRadius: 19,
    padding: 17,
    marginBottom: 24,
    shadowColor: C.ink,
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 3,
  },

  amountTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  amountLabel: {
    color: C.ink,
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1.2,
  },

  amountPreview: {
    color: C.ink,
    fontSize: 27,
    fontWeight: "900",
    marginTop: 17,
  },

  amountHint: {
    color: "#55594A",
    fontSize: 10,
    marginTop: 5,
  },

  amountDivider: {
    height: 1,
    backgroundColor: "#9BAE53",
    marginTop: 16,
    marginBottom: 11,
  },

  amountFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  amountFooterText: {
    color: "#55594A",
    fontSize: 9,
    flex: 1,
  },

  // SECTION
  section: {
    marginBottom: 23,
  },

  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },

  sectionTitle: {
    color: C.ink,
    fontSize: 15,
    fontWeight: "900",
  },

  required: {
    color: "#A52A2A",
    fontSize: 8,
    fontWeight: "900",
    backgroundColor: "#F8DDDD",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },

  optional: {
    color: "#697B28",
    fontSize: 8,
    fontWeight: "900",
    backgroundColor: "#EDF4D4",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },

  sectionDescription: {
    color: C.muted,
    fontSize: 10,
    lineHeight: 16,
    marginTop: -5,
    marginBottom: 12,
  },

  // TYPE
  typeRow: {
    flexDirection: "row",
    gap: 10,
  },

  typeCard: {
    flex: 1,
    minWidth: 0,
    minHeight: 85,
    padding: 11,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: C.surface,
    borderWidth: 1.6,
    borderColor: "#D9D7CD",
    borderRadius: 14,
  },

  typeIcon: {
    width: 37,
    height: 37,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },

  typeInfo: {
    flex: 1,
  },

  typeTitle: {
    color: C.ink,
    fontSize: 10,
    fontWeight: "900",
  },

  typeDescription: {
    color: "#555555",
    fontSize: 9,
    marginTop: 4,
  },

  // INPUT
  label: {
    color: C.ink,
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 0.8,
    marginBottom: 7,
  },

  inputBox: {
    minHeight: 51,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 11,
    backgroundColor: C.surface,
    borderWidth: 1.5,
    borderColor: C.ink,
    borderRadius: 11,
    marginBottom: 15,
  },

  inputIcon: {
    width: 31,
    height: 31,
    borderRadius: 9,
    backgroundColor: "#F0F0E8",
    alignItems: "center",
    justifyContent: "center",
  },

  rupiahIcon: {
    color: C.ink,
    fontSize: 11,
    fontWeight: "900",
  },

  input: {
    flex: 1,
    color: C.ink,
    fontSize: 13,
    paddingVertical: 12,
  },

  // CATEGORY
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 9,
  },

  categoryCard: {
    width: "31.5%",
    minHeight: 83,
    backgroundColor: C.surface,
    borderWidth: 1.5,
    borderColor: "#D9D7CD",
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 9,
    position: "relative",
  },

  categoryCardActive: {
    backgroundColor: "#F0F6D8",
    borderWidth: 2,
    borderColor: C.ink,
  },

  categoryIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },

  categoryText: {
    color: C.ink,
    fontSize: 9,
    fontWeight: "700",
    textAlign: "center",
  },

  categoryTextActive: {
    fontWeight: "900",
  },

  categoryCheck: {
    position: "absolute",
    top: 5,
    right: 5,
    width: 16,
    height: 16,
    borderRadius: 9,
    backgroundColor: "#202020",
    alignItems: "center",
    justifyContent: "center",
  },

  // UPLOAD
  uploadCard: {
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    backgroundColor: C.surface,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: "#929084",
    borderRadius: 15,
  },

  uploadIcon: {
    width: 53,
    height: 53,
    backgroundColor: C.lime,
    borderWidth: 1.5,
    borderColor: C.ink,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 11,
  },

  uploadTitle: {
    color: C.ink,
    fontSize: 12,
    fontWeight: "900",
  },

  uploadSubtitle: {
    color: C.muted,
    fontSize: 10,
    marginTop: 5,
  },

  uploadButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: C.lime,
    borderWidth: 1.3,
    borderColor: C.ink,
    borderRadius: 9,
    paddingHorizontal: 13,
    paddingVertical: 8,
    marginTop: 13,
  },

  uploadButtonText: {
    color: C.ink,
    fontSize: 10,
    fontWeight: "900",
  },

  documentCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 13,
    backgroundColor: C.surface,
    borderWidth: 1.5,
    borderColor: C.ink,
    borderRadius: 13,
    gap: 10,
  },

  documentIcon: {
    width: 43,
    height: 43,
    borderRadius: 12,
    backgroundColor: C.lime,
    alignItems: "center",
    justifyContent: "center",
  },

  documentInfo: {
    flex: 1,
  },

  documentTitle: {
    color: C.ink,
    fontSize: 11,
    fontWeight: "900",
  },

  documentMeta: {
    color: C.muted,
    fontSize: 9,
    marginTop: 5,
  },

  removeDocument: {
    width: 35,
    height: 35,
    borderRadius: 10,
    backgroundColor: "#FCEAEA",
    alignItems: "center",
    justifyContent: "center",
  },

  notice: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 7,
    marginTop: 10,
  },

  noticeText: {
    color: C.muted,
    fontSize: 9,
    lineHeight: 15,
    flex: 1,
  },

  // SUMMARY
  summaryCard: {
    backgroundColor: C.surface,
    borderWidth: 1.5,
    borderColor: C.ink,
    borderRadius: 15,
    padding: 14,
    marginBottom: 19,
  },

  summaryHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 13,
  },

  summaryTitle: {
    color: C.ink,
    fontSize: 12,
    fontWeight: "900",
  },

  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 9,
  },

  summaryLabel: {
    color: C.muted,
    fontSize: 10,
  },

  summaryValue: {
    color: C.ink,
    fontSize: 10,
    fontWeight: "800",
  },

  summaryDivider: {
    height: 1,
    backgroundColor: "#E7E5DA",
    marginVertical: 5,
  },

  summaryTotalLabel: {
    color: C.ink,
    fontSize: 11,
    fontWeight: "900",
  },

  summaryTotalValue: {
    color: C.ink,
    fontSize: 14,
    fontWeight: "900",
  },

  // BUTTONS
  saveButton: {
    minHeight: 54,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: C.lime,
    borderWidth: 2,
    borderColor: C.ink,
    borderRadius: 12,
    shadowColor: C.ink,
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 3,
  },

  saveButtonText: {
    color: C.ink,
    fontSize: 12,
    fontWeight: "900",
  },

  cancelButton: {
    minHeight: 45,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 9,
  },

  cancelButtonText: {
    color: C.muted,
    fontSize: 11,
    fontWeight: "800",
  },

  footer: {
    color: "#A5A296",
    textAlign: "center",
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 1.3,
    marginTop: 14,
  },
});
