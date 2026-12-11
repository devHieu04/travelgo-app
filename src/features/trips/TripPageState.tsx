import { Text, View } from "react-native";

import type { TripScreenKey } from "@/features/account/accountContinuation";
import { testSignInEnabled } from "@/features/account/testAuthApi";
import { PreviewButton, previewStyles as styles } from "@/features/stitch-preview/PreviewLayout";
import { InternalLink } from "@/features/stitch-preview/InternalLink";

export function TripPageState({ authenticated, tripId, itemId, expenseId, from, estimateFrom, screen, loading, error, reload }: { authenticated: boolean; tripId?: string; itemId?: string; expenseId?: string; from?: "budget" | "estimate"; estimateFrom?: "budget"; screen: TripScreenKey; loading?: boolean; error?: string; reload?: () => void }) {
  if (!tripId) return <InternalLink href="/trip" style={styles.link}>Chọn chuyến đi</InternalLink>;
  if (!authenticated && tripId !== "demo") return <View style={styles.card}>
    <Text style={styles.text}>Chuyến đi riêng tư cần phiên kiểm thử.</Text>
    {testSignInEnabled && <InternalLink href={{ pathname: "/account/sign-in", params: { next: screen, tripId, ...(itemId && { itemId }), ...(expenseId && { expenseId }), ...(from && { from }), ...(estimateFrom && { estimateFrom }) } }} style={styles.link}>Mở đăng nhập</InternalLink>}
  </View>;
  if (error) return <View style={styles.card}>
    <Text accessibilityRole="alert" style={styles.error}>{error}</Text>
    {reload && <PreviewButton label="Thử tải lại" secondary onPress={reload} />}
  </View>;
  if (loading) return <Text style={styles.text}>Đang tải dữ liệu…</Text>;
  return null;
}
