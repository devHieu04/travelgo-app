import { useLocalSearchParams } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { PreviewLayout, previewStyles, stitchColors } from "@/features/stitch-preview/PreviewLayout";
import { InternalLink } from "@/features/stitch-preview/InternalLink";
import { exampleAmount, exampleTotal, settlementExample } from "@/features/stitch-preview/settlementExample";
import { SettlementParties, SettlementSummary } from "@/features/stitch-preview/SettlementSummary";

export default function ReceiptScreen() {
  const { tripId } = useLocalSearchParams<{ tripId?: string }>();
  const backHref = tripId ? { pathname: "/trip/budget" as const, params: { tripId } } : "/";
  return (
    <PreviewLayout title="Biên lai giao dịch" subtitle={settlementExample.trip} backHref={backHref} backLabel={tripId ? "Quay lại" : "Trang chủ"} dismissBack presentation="payment" notice="Biên lai minh họa">
      <View style={styles.hero}>
        <Text aria-hidden style={styles.seal}>✓</Text>
        <Text style={previewStyles.badge}>Quyết toán thành công trong mô phỏng</Text>
        <Text style={styles.amount}>{exampleAmount(exampleTotal)}</Text>
      </View>
      <SettlementParties />
      <SettlementSummary />
      <Text style={previewStyles.detail}>Biên lai dùng dữ liệu hư cấu, không xác nhận giao dịch hoặc thay đổi số dư thật.</Text>
      <InternalLink href={backHref} style={previewStyles.link}>{tripId ? "Về sổ chi" : "Trang chủ"}</InternalLink>
    </PreviewLayout>
  );
}

const styles = StyleSheet.create({
  amount: { color: stitchColors.ink, fontSize: 36, fontWeight: "800", textAlign: "center" },
  hero: { alignItems: "center", backgroundColor: stitchColors.card, padding: 20, gap: 12, borderRadius: 24 },
  seal: { width: 54, height: 54, lineHeight: 54, textAlign: "center", borderRadius: 27, overflow: "hidden", backgroundColor: stitchColors.primary, color: stitchColors.card, fontSize: 25, fontWeight: "800" },
});
