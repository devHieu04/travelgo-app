import { Link } from "expo-router";
import { Text, View } from "react-native";

import { testSignInEnabled } from "@/features/account/testAuthApi";
import { PreviewButton, previewStyles as styles } from "@/features/stitch-preview/PreviewLayout";

export function TripPageState({ authenticated, tripId, loading, error, reload }: { authenticated: boolean; tripId?: string; loading?: boolean; error?: string; reload?: () => void }) {
  if (!authenticated && tripId !== "demo") return <View style={styles.card}>
    <Text style={styles.text}>Chuyến đi riêng tư cần phiên kiểm thử.</Text>
    {testSignInEnabled && <Link href="/account/sign-in" style={styles.link}>Mở đăng nhập</Link>}
  </View>;
  if (!tripId) return <Link href="/trip" style={styles.link}>Chọn chuyến đi</Link>;
  if (error) return <View style={styles.card}>
    <Text accessibilityRole="alert" style={styles.error}>{error}</Text>
    {reload && <PreviewButton label="Thử tải lại" secondary onPress={reload} />}
  </View>;
  if (loading) return <Text style={styles.text}>Đang tải dữ liệu…</Text>;
  return null;
}
