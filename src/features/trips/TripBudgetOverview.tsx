import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";

import { previewStyles as styles, stitchColors } from "@/features/stitch-preview/PreviewLayout";
import { formatVnd, type Budget, type TripDetail } from "./tripTypes";

export function TripBudgetOverview({ budget, trip, showDetails, children }: { budget: Budget; trip?: TripDetail; showDetails?: boolean; children?: ReactNode }) {
  const total = trip && budget.budgetPerPerson !== null ? budget.budgetPerPerson * trip.members.length : null;
  const remaining = total === null ? null : total - budget.spentTotal;
  const percentage = total && total > 0 ? Math.round(budget.spentTotal / total * 100) : null;
  const progress = percentage === null ? 0 : Math.min(100, percentage);

  return <View style={[styles.card, local.card, showDetails && local.ledger]}>
    <View style={local.line}>
      <View style={local.heading}>
        <Text accessibilityRole="header" style={local.label}>Ngân sách tổng thể</Text>
        <Text style={local.amount}>{total === null ? budget.budgetPerPerson === null ? "Chưa đặt" : "—" : formatVnd(total)}</Text>
      </View>
      <View style={local.icon} aria-hidden><Text style={local.iconText}>▤</Text></View>
    </View>
    <View style={local.metrics}>
      <View style={local.metric}>
        <Text style={styles.detail}>Đã chi thực tế{percentage === null ? "" : ` (${percentage}%)`}</Text>
        <Text style={local.metricValue}>{formatVnd(budget.spentTotal)}</Text>
      </View>
      {remaining !== null && <View style={local.metric}>
        <Text style={styles.detail}>{remaining < 0 ? "Vượt ngân sách" : "Còn lại"}</Text>
        <Text style={[local.metricValue, remaining < 0 && local.over]}>{formatVnd(Math.abs(remaining))}</Text>
      </View>}
    </View>
    {percentage !== null && <View style={local.track} accessibilityRole="progressbar" accessibilityLabel="Tiến độ hạn mức dự kiến" accessibilityValue={{ min: 0, max: 100, now: progress }}>
      <View style={[local.progress, { width: `${progress}%` }]} />
    </View>}
    {showDetails && <View style={local.line}>
      <Text style={styles.detail}>Ngân sách mỗi người · {budget.budgetPerPerson === null ? "Chưa đặt" : formatVnd(budget.budgetPerPerson)}</Text>
      <Text style={styles.detail}>Dự trù mỗi người · {budget.estimatedPerPerson === null ? "Chưa có" : formatVnd(budget.estimatedPerPerson)}</Text>
    </View>}
    {children}
  </View>;
}

const local = StyleSheet.create({
  card: { padding: 16, borderRadius: 24 },
  ledger: { backgroundColor: "#edfffb" },
  line: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8 },
  heading: { flexShrink: 1, gap: 4 },
  label: { color: stitchColors.primaryDark, fontSize: 13, fontWeight: "700", textTransform: "uppercase" },
  amount: { color: stitchColors.ink, fontSize: 32, lineHeight: 38, fontWeight: "800" },
  icon: { width: 38, height: 38, borderRadius: 19, backgroundColor: stitchColors.mint, alignItems: "center", justifyContent: "center" },
  iconText: { color: stitchColors.primaryDark, fontSize: 20, fontWeight: "700" },
  metrics: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  metric: { flexGrow: 1, flexBasis: 130, minWidth: 0, backgroundColor: stitchColors.low, borderRadius: 16, padding: 10, gap: 3 },
  metricValue: { color: stitchColors.primaryDark, fontSize: 19, lineHeight: 23, fontWeight: "800" },
  over: { color: stitchColors.error },
  track: { height: 8, borderRadius: 8, overflow: "hidden", backgroundColor: stitchColors.high },
  progress: { height: 8, borderRadius: 8, backgroundColor: stitchColors.primary },
});
