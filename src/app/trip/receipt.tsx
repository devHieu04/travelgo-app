import { useLocalSearchParams } from "expo-router";
import { Share, StyleSheet, Text, View } from "react-native";

import { useSession } from "@/features/account/SessionProvider";
import { PreviewButton, PreviewLayout, previewStyles, stitchColors } from "@/features/stitch-preview/PreviewLayout";
import { InternalLink } from "@/features/stitch-preview/InternalLink";
import { TripPageState } from "@/features/trips/TripPageState";
import { formatVnd, type Settlement, type TripDetail } from "@/features/trips/tripTypes";
import { useTripData } from "@/features/trips/useTripData";

/** FE-10: biên lai của một lần chuyển khoản trả nợ đã ghi trong sổ chi. */
export default function ReceiptScreen() {
  const { tripId, settlementId } = useLocalSearchParams<{ tripId?: string; settlementId?: string }>();
  const { authenticated } = useSession();
  const trip = useTripData<TripDetail>(tripId);
  const settlements = useTripData<Settlement[]>(tripId, "/settlements");
  const backHref = tripId ? { pathname: "/trip/budget" as const, params: { tripId } } : ("/trips" as const);
  const record = settlements.data?.find(({ id }) => id === settlementId);
  const nameOf = (id?: string | null) => trip.data?.members.find((m) => m.id === id)?.displayName ?? "Thành viên đã rời";
  const time = record ? new Date(record.settledAt).toLocaleString("vi-VN") : "";
  const reference = record ? `TG-${record.id.slice(0, 8).toUpperCase()}` : "";

  return (
    <PreviewLayout title="Biên lai giao dịch" subtitle={trip.data?.title ?? "Quyết toán"} backHref={backHref} backLabel="Về sổ chi" presentation="payment">
      <TripPageState authenticated={authenticated} tripId={tripId} screen="budget" loading={trip.loading || settlements.loading} error={trip.error ?? settlements.error} reload={() => void Promise.all([trip.reload(), settlements.reload()])} />
      {settlements.data && !record && <Text accessibilityRole="alert" style={previewStyles.error}>Không tìm thấy khoản chuyển này. Có thể đã được hoàn tác.</Text>}
      {record && <>
        <View style={styles.hero}>
          <Text aria-hidden style={styles.seal}>✓</Text>
          <Text style={previewStyles.badge}>{record.sepaySandbox ? "SePay Sandbox · Giao dịch mô phỏng" : "Đã ghi nhận trong sổ chi"}</Text>
          <Text style={styles.amount}>{formatVnd(record.amount)}</Text>
          <Text style={previewStyles.detail}>{time}</Text>
        </View>
        <View style={previewStyles.card}>
          <Row label="Người chuyển" value={nameOf(record.fromMemberId)} />
          <Row label="Người nhận" value={nameOf(record.toMemberId)} />
          <Row label="Ghi nhận bởi" value={record.sepaySandbox ? "SePay Sandbox" : nameOf(record.createdByMemberId)} />
          {record.note && <Row label="Ghi chú" value={record.note} />}
          <Row label="Mã tham chiếu" value={reference} />
        </View>
        <Text style={previewStyles.detail}>{record.sepaySandbox ? "Giao dịch thử nghiệm, không có tiền thật được chuyển." : "Biên lai do thành viên xác nhận trong TravelGo, không phải chứng từ của ngân hàng."}</Text>
        {!record.sepaySandbox && <PreviewButton label="Gửi biên lai vào nhóm" secondary onPress={() => void Share.share({
          message: `TravelGo · ${trip.data?.title ?? ""}\n${nameOf(record.fromMemberId)} đã trả ${nameOf(record.toMemberId)} ${formatVnd(record.amount)} lúc ${time}.\nMã: ${reference}`,
        })} />}
      </>}
      <InternalLink href={backHref} style={previewStyles.link}>Về sổ chi</InternalLink>
    </PreviewLayout>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return <View style={styles.row}>
    <Text style={previewStyles.detail}>{label}</Text>
    <Text style={previewStyles.label}>{value}</Text>
  </View>;
}

const styles = StyleSheet.create({
  amount: { color: stitchColors.ink, fontSize: 36, fontWeight: "800", textAlign: "center" },
  hero: { alignItems: "center", backgroundColor: stitchColors.card, padding: 20, gap: 12, borderRadius: 24 },
  seal: { width: 54, height: 54, lineHeight: 54, textAlign: "center", borderRadius: 27, overflow: "hidden", backgroundColor: stitchColors.primary, color: stitchColors.card, fontSize: 25, fontWeight: "800" },
  row: { flexDirection: "row", justifyContent: "space-between", gap: 12, flexWrap: "wrap" },
});
