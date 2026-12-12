import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";

import { PreviewButton, PreviewLayout, previewStyles, stitchColors } from "@/features/stitch-preview/PreviewLayout";
import { InternalLink } from "@/features/stitch-preview/InternalLink";
import { exampleAmount, exampleTotal, settlementExample } from "@/features/stitch-preview/settlementExample";
import { SettlementParties, SettlementSummary } from "@/features/stitch-preview/SettlementSummary";

type Detection = "waiting" | "detected" | "expired";

const stateMessages: Record<Detection, string> = {
  waiting: "Đang chờ nhận diện minh họa.",
  detected: "Đã nhận diện giao dịch mẫu.",
  expired: "Mã minh họa đã hết hạn.",
};

export default function SettlementScreen() {
  const router = useRouter();
  const { tripId } = useLocalSearchParams<{ tripId?: string }>();
  const [detection, setDetection] = useState<Detection | null>(null);
  const receipt = { pathname: "/trip/receipt" as const, params: tripId ? { tripId } : {} };

  return (
    <PreviewLayout title="Quét mã VietQR chuyển khoản" subtitle={settlementExample.trip} backHref={tripId ? { pathname: "/trip/budget", params: { tripId } } : "/"} backLabel={tripId ? "Quay lại" : "Trang chủ"} dismissBack presentation="payment" notice="Thanh toán minh họa">
      <View style={styles.total}>
        <Text style={previewStyles.detail}>Tổng quyết toán</Text>
        <Text style={styles.amount}>{exampleAmount(exampleTotal)}</Text>
      </View>
      {detection && <View style={detection === "expired" ? previewStyles.errorBanner : previewStyles.successBanner}>
        <Text accessibilityRole="alert" style={detection === "expired" ? previewStyles.error : previewStyles.success}>{stateMessages[detection]}</Text>
      </View>}
      <View style={[previewStyles.card, styles.qrCard]}>
        <Text accessibilityRole="header" style={previewStyles.label}>VietQR minh họa</Text>
        <Image accessibilityLabel="Mã QR minh họa, không dùng để thanh toán" source={require("../../../assets/images/settlement-example-qr.png")} style={styles.qr} />
        <Text style={previewStyles.caption}>Mã mẫu không dùng để thanh toán.</Text>
      </View>
      <SettlementParties />
      <SettlementSummary />
      <View style={previewStyles.card}>
        {detection === null ? <>
          <PreviewButton label="Mở biên lai minh họa" onPress={() => router.push(receipt)} />
          <PreviewButton label="Mô phỏng nhận diện chuyển khoản" secondary onPress={() => setDetection("waiting")} />
        </> : <>
          {detection === "waiting" && <>
            <PreviewButton label="Mô phỏng nhận diện thành công" onPress={() => setDetection("detected")} />
            <PreviewButton label="Mô phỏng mã hết hạn" secondary onPress={() => setDetection("expired")} />
          </>}
          {detection === "detected" && <InternalLink href={receipt} style={previewStyles.link}>Xem biên lai minh họa</InternalLink>}
          {detection === "expired" && <PreviewButton label="Thử lại mô phỏng" onPress={() => setDetection("waiting")} />}
          <PreviewButton label="Quay lại mã minh họa" secondary onPress={() => setDetection(null)} />
        </>}
      </View>
    </PreviewLayout>
  );
}

const styles = StyleSheet.create({
  amount: { color: "#006259", fontSize: 38, fontWeight: "800", textAlign: "center" },
  total: { alignItems: "center", gap: 4, padding: 16, borderRadius: 22, backgroundColor: stitchColors.mint },
  qrCard: { alignItems: "center", paddingVertical: 22, backgroundColor: "#f6f6ff" },
  qr: { width: 228, height: 228, borderRadius: 18, backgroundColor: "white", padding: 10 },
});
