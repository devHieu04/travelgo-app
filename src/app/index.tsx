import { Link } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

export default function Index() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>TravelGo</Text>
      <Text style={styles.subtitle}>
        Lên lịch trình và ngân sách chung cho cả nhóm.
      </Text>
      <View style={styles.navigation}>
        <Link href="/places" style={styles.link}>Địa điểm</Link>
        <Link href="/favorites" style={styles.link}>Yêu thích</Link>
        <Link href="/account" style={styles.link}>Tài khoản</Link>
      </View>
      <Text style={styles.previewTitle}>Bản xem Stitch</Text>
      <View style={styles.previewNavigation}>
        <Link href={{ pathname: "/trip", params: { tripId: "demo" } }} style={styles.previewLink}>Workspace</Link>
        <Link href={{ pathname: "/trip/budget", params: { tripId: "demo" } }} style={styles.previewLink}>Ngân sách</Link>
        <Link href={{ pathname: "/trip/expense", params: { tripId: "demo" } }} style={styles.previewLink}>Khoản chi</Link>
        <Link href={{ pathname: "/trip/estimate", params: { tripId: "demo" } }} style={styles.previewLink}>Dự trù</Link>
        <Link href={{ pathname: "/trip/packing", params: { tripId: "demo" } }} style={styles.previewLink}>Hành lý</Link>
        <Link href={{ pathname: "/trip/settlement", params: { tripId: "demo" } }} style={styles.previewLink}>VietQR</Link>
        <Link href="/account?demo=1" style={styles.previewLink}>Profile</Link>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 8,
  },
  title: {
    fontSize: 32,
    fontWeight: "700",
  },
  subtitle: {
    fontSize: 16,
    textAlign: "center",
    opacity: 0.7,
  },
  navigation: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 16, marginTop: 16 },
  link: {
    backgroundColor: "#e5f2ed",
    color: "#17342c",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 10,
    fontWeight: "700",
  },
  previewTitle: { marginTop: 24, color: "#00685f", fontSize: 14, fontWeight: "800" },
  previewNavigation: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 10 },
  previewLink: { backgroundColor: "#e2e7ff", color: "#004c46", paddingHorizontal: 14, paddingVertical: 10, borderRadius: 20, fontWeight: "700" },
});
