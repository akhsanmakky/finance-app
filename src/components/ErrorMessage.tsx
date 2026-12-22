import { Pressable, StyleSheet, Text, View } from "react-native";

interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
}

export default function ErrorMessage({ message, onRetry }: ErrorMessageProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Terjadi kesalahan</Text>
      <Text style={styles.message}>{message}</Text>
      {onRetry && (
        <Pressable style={styles.button} onPress={onRetry}>
          <Text style={styles.buttonText}>Coba Lagi</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    margin: 20,
    borderRadius: 12,
    backgroundColor: "#fee2e2",
    alignItems: "center",
  },
  title: { fontSize: 16, fontWeight: "bold", color: "#b91c1c" },
  message: { marginTop: 6, color: "#7f1d1d", textAlign: "center" },
  button: {
    marginTop: 12,
    backgroundColor: "#dc2626",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  buttonText: { color: "#ffffff", fontWeight: "bold" },
});
