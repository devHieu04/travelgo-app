import { Link, useLocalSearchParams, useRouter } from "expo-router";
import { Image, StyleSheet, Text, View } from "react-native";

import { PreviewButton, PreviewLayout, previewStyles } from "@/features/stitch-preview/PreviewLayout";
import { exampleAmount, exampleTotal, settlementExample } from "@/features/stitch-preview/settlementExample";
import { SettlementSummary } from "@/features/stitch-preview/SettlementSummary";

export default function SettlementScreen() {
  const router = useRouter();
  const { tripId } = useLocalSearchParams<{ tripId?: string }>();
  const receipt = { pathname: "/trip/receipt" as const, params: tripId ? { tripId } : {} };

  return (
    <PreviewLayout title="Chuyển khoản VietQR" subtitle={settlementExample.trip} backHref={tripId ? { pathname: "/trip/budget", params: { tripId } } : "/"} backLabel={tripId ? "Về sổ chi" : "Trang chủ"} notice="Thanh toán minh họa">
      <Text style={styles.amount}>{exampleAmount(exampleTotal)}</Text>
      <View style={[previewStyles.card, styles.qrCard]}>
        <Image accessibilityLabel="Mã QR minh họa, không dùng để thanh toán" source={require("../../../assets/images/settlement-example-qr.png")} style={styles.qr} />
        <Text style={previewStyles.caption}>Mã mẫu không dùng để thanh toán.</Text>
      </View>
      <View style={previewStyles.card}>
        <Text style={previewStyles.label}>Người gửi · {settlementExample.sender}</Text>
        <Text style={previewStyles.label}>Người nhận · {settlementExample.recipient}</Text>
        <Text style={previewStyles.detail}>Nội dung giao dịch mẫu · {settlementExample.reference}</Text>
      </View>
      <SettlementSummary />
      <PreviewButton label="Mở biên lai minh họa" onPress={() => router.push(receipt)} />
    </PreviewLayout>
  );
}

const styles = StyleSheet.create({
  amount: { color: "#006259", fontSize: 38, fontWeight: "800", textAlign: "center" },
  qrCard: { alignItems: "center" },
  qr: { width: 196, height: 196 },
});
