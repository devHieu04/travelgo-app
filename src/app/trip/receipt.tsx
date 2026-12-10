import { Link, useLocalSearchParams } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { PreviewLayout, previewStyles } from "@/features/stitch-preview/PreviewLayout";
import { exampleAmount, exampleTotal, settlementExample } from "@/features/stitch-preview/settlementExample";
import { SettlementSummary } from "@/features/stitch-preview/SettlementSummary";

export default function ReceiptScreen() {
  const { tripId } = useLocalSearchParams<{ tripId?: string }>();
  return (
    <PreviewLayout title="Biên lai giao dịch" subtitle={settlementExample.trip} backHref={{ pathname: "/trip/settlement", params: tripId ? { tripId } : {} }} backLabel="Về VietQR minh họa" notice="Biên lai minh họa">
      <View style={previewStyles.card}>
        <Text style={styles.amount}>{exampleAmount(exampleTotal)}</Text>
        <Text style={previewStyles.caption}>Quyết toán thành công trong mô phỏng</Text>
        <Text style={previewStyles.text}>Người chuyển · {settlementExample.sender}</Text>
        <Text style={previewStyles.text}>Người nhận · {settlementExample.recipient}</Text>
        <Text style={previewStyles.detail}>Mã biên lai mẫu · {settlementExample.reference}</Text>
      </View>
      <SettlementSummary />
      <Text style={previewStyles.detail}>Biên lai dùng dữ liệu hư cấu, không xác nhận giao dịch hoặc thay đổi số dư thật.</Text>
      <Link href={tripId ? { pathname: "/trip/budget", params: { tripId } } : "/"} style={previewStyles.link}>{tripId ? "Về sổ chi" : "Trang chủ"}</Link>
    </PreviewLayout>
  );
}

const styles = StyleSheet.create({
  amount: { color: "#101629", fontSize: 36, fontWeight: "800", textAlign: "center" },
});
