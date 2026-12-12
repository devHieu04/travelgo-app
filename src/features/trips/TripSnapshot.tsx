import { StyleSheet, Text, View } from "react-native";

import { previewStyles as styles, stitchColors } from "@/features/stitch-preview/PreviewLayout";
import { InternalLink } from "@/features/stitch-preview/InternalLink";
import { formatVnd, type Budget, type PackingItem, type TripDetail } from "./tripTypes";
import { useTripData } from "./useTripData";

/** Thẻ tóm tắt ngân sách và tiến độ hành lý của chuyến (số thật từ API). */
export function TripSnapshot({ trip }: { trip: TripDetail }) {
  const budget = useTripData<Budget>(trip.id, "/budget");
  const packing = useTripData<PackingItem[]>(trip.id, "/packing-items");
  const totalBudget = trip.budgetPerPerson !== null ? trip.budgetPerPerson * trip.members.length : null;
  const spent = budget.data?.spentTotal ?? 0;
  const percent = totalBudget ? Math.round((spent / totalBudget) * 100) : null;
  const packed = packing.data?.filter(({ isPacked }) => isPacked).length ?? 0;
  const items = packing.data?.length ?? 0;

  return <View style={local.grid}>
    <View style={[styles.card, local.tile]}>
      <View style={local.heading}>
        <Text accessibilityRole="header" style={styles.label}>Ngân sách</Text>
        {percent !== null && <Text style={[styles.badge, percent > 100 && local.over]}>{percent}%</Text>}
      </View>
      <Text style={local.big}>{formatVnd(spent)}</Text>
      <Text style={styles.detail}>{totalBudget !== null ? `đã chi trên ${formatVnd(totalBudget)} (${trip.members.length} người)` : "Chưa đặt ngân sách"}</Text>
      {totalBudget !== null && <View style={local.track} aria-hidden><View style={[local.fill, { width: `${Math.min(100, percent ?? 0)}%` }, (percent ?? 0) > 100 && local.fillOver]} /></View>}
      <InternalLink href={{ pathname: "/trip/budget", params: { tripId: trip.id } }} style={styles.link}>Mở sổ chi ›</InternalLink>
    </View>
    <View style={[styles.card, local.tile]}>
      <View style={local.heading}>
        <Text accessibilityRole="header" style={styles.label}>Hành lý</Text>
        <Text style={styles.badge}>{packed}/{items}</Text>
      </View>
      <Text style={local.big}>{items ? `${Math.round((packed / items) * 100)}%` : "—"}</Text>
      <Text style={styles.detail}>{items ? "món đã chuẩn bị" : "Chưa có món nào"}</Text>
      <InternalLink href={{ pathname: "/trip/packing", params: { tripId: trip.id } }} style={styles.link}>Mở hành lý ›</InternalLink>
    </View>
  </View>;
}

const local = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  tile: { flexGrow: 1, flexBasis: 220, padding: 18, gap: 6 },
  heading: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  big: { color: stitchColors.ink, fontSize: 24, fontWeight: "800" },
  track: { height: 8, borderRadius: 4, backgroundColor: stitchColors.high, overflow: "hidden" },
  fill: { height: 8, backgroundColor: stitchColors.primary },
  fillOver: { backgroundColor: stitchColors.error },
  over: { backgroundColor: stitchColors.errorSurface, color: stitchColors.error },
});
