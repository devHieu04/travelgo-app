import { Link, useLocalSearchParams } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { useTestSession } from "@/features/account/TestSessionProvider";
import { PreviewLayout, previewStyles as styles, stitchColors } from "@/features/stitch-preview/PreviewLayout";
import { HolidayAdvisories } from "@/features/trips/HolidayAdvisories";
import { TripPageState } from "@/features/trips/TripPageState";
import { TripSectionTabs } from "@/features/trips/TripSectionTabs";
import { formatVnd, type Budget, type Expense, type TripDetail } from "@/features/trips/tripTypes";
import { useTripData } from "@/features/trips/useTripData";

function suggestedTransfers(balances: Budget["balances"]) {
  const lenders = balances.filter(({ balance }) => balance > 0).map((row) => ({ ...row })).sort((a, b) => b.balance - a.balance);
  const borrowers = balances.filter(({ balance }) => balance < 0).map((row) => ({ ...row })).sort((a, b) => a.balance - b.balance);
  const transfers: { from: string; to: string; fromId: string; toId: string; amount: number }[] = [];
  let i = 0;
  let j = 0;
  while (i < borrowers.length && j < lenders.length) {
    const from = borrowers[i];
    const to = lenders[j];
    const amount = Math.min(-from.balance, to.balance);
    transfers.push({ from: from.displayName, to: to.displayName, fromId: from.memberId, toId: to.memberId, amount });
    from.balance += amount;
    to.balance -= amount;
    if (from.balance === 0) i++;
    if (to.balance === 0) j++;
  }
  return transfers;
}

export default function BudgetScreen() {
  const { tripId, saved } = useLocalSearchParams<{ tripId?: string; saved?: string }>();
  const { authenticated } = useTestSession();
  const { data: trip } = useTripData<TripDetail>(tripId);
  const budget = useTripData<Budget>(tripId, "/budget");
  const expenses = useTripData<Expense[]>(tripId, "/expenses");
  const settled = budget.data?.balances.some(({ settledPaid }) => settledPaid > 0);
  const fullySettled = settled && budget.data?.balances.every(({ balance }) => balance === 0);
  const plannedTotal = trip && typeof budget.data?.budgetPerPerson === "number"
    ? budget.data.budgetPerPerson * trip.members.length
    : null;
  const spendRatio = plannedTotal ? Math.min(1, budget.data!.spentTotal / plannedTotal) : 0;
  const names = new Map(budget.data?.balances.map(({ memberId, displayName }) => [memberId, displayName]));
  const name = (id: string) => names.get(id) ?? "Thành viên";

  return <PreviewLayout title="Lịch trình" subtitle={trip?.title ?? "Khám phá Đà Nẵng 3N2Đ"} backHref={tripId ? { pathname: "/trip", params: { tripId } } : "/trip"} backLabel="Quay lại" tab="budget" tripId={tripId}>
    <TripPageState authenticated={authenticated} tripId={tripId} loading={budget.loading || expenses.loading} error={budget.error ?? expenses.error} reload={() => void Promise.all([budget.reload(), expenses.reload()])} />
    {trip && <TripSectionTabs tripId={trip.id} active="budget" />}
    {!!saved && expenses.data?.some(({ id }) => id === saved) && <View style={styles.successBanner}><Text accessibilityRole="alert" style={styles.success}>Đã lưu khoản chi.</Text></View>}
    {!!saved && (budget.error || expenses.error) && <Text style={styles.detail}>Khoản chi đã được ghi. Chưa tải lại được đầy đủ sổ chi.</Text>}
    {budget.data && tripId && <>
      <View style={[styles.card, local.summary]}>
        <Text accessibilityRole="header" style={styles.label}>Ngân sách tổng thể</Text>
        <Text style={styles.title}>
          {budget.data.budgetPerPerson === null ? "Chưa đặt" : plannedTotal === null ? "—" : formatVnd(plannedTotal)}
        </Text>
        {plannedTotal !== null && (
          <View style={local.progressTrack} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(spendRatio * 100) }}>
            <View style={[local.progress, { width: `${Math.round(spendRatio * 100)}%` }]} />
          </View>
        )}
        <Text style={styles.detail}>
          Đã chi thực tế: {formatVnd(budget.data.spentTotal)}
          {plannedTotal !== null && plannedTotal > 0 && (" (" + Math.round(spendRatio * 100) + "%)")}
          {plannedTotal !== null && " · Còn lại " + formatVnd(Math.max(0, plannedTotal - budget.data.spentTotal))}
        </Text>
        <View style={local.metrics}>
          <View style={local.metric}><Text style={styles.detail}>Ngân sách mỗi người</Text><Text style={styles.label}>{budget.data.budgetPerPerson === null ? "Chưa đặt" : formatVnd(budget.data.budgetPerPerson)}</Text></View>
          <View style={local.metric}><Text style={styles.detail}>Dự trù mỗi người</Text><Text style={styles.label}>{budget.data.estimatedPerPerson === null ? "Chưa có" : formatVnd(budget.data.estimatedPerPerson)}</Text></View>
        </View>
        <View style={styles.row}>
          {trip && trip.status !== "cancelled" && <Link href={{ pathname: "/trip/expense", params: { tripId } }} style={styles.link}>Thêm khoản chi / dự trù mới</Link>}
          <Link href={{ pathname: "/trip/estimate", params: { tripId } }} style={styles.link}>Dự trù ngân sách</Link>
        </View>
      </View>
      <HolidayAdvisories tripId={tripId} />
      <View style={styles.card}>
        <Text accessibilityRole="header" style={styles.label}>Quyết toán tạm tính</Text>
        {settled && <View style={styles.successBanner}><Text style={styles.success}>{fullySettled ? "Đã quyết toán theo sổ chi." : "Đã ghi nhận các khoản trả trong sổ chi."}</Text></View>}
        {budget.data.balances.map((row) => <View key={row.memberId} style={local.ledgerRow}>
          <View style={styles.row}>
            <Text style={local.person}>{row.displayName}</Text>
            <Text style={[styles.badge, row.balance < 0 && local.debt]}>{row.balance === 0 ? "Cân bằng" : row.balance > 0 ? `Được nhận ${formatVnd(row.balance)}` : `Cần trả ${formatVnd(-row.balance)}`}</Text>
          </View>
          {row.settledPaid > 0 && <Text style={styles.detail}>Khoản trả đã ghi nhận · {formatVnd(row.settledPaid)}</Text>}
        </View>)}
        {suggestedTransfers(budget.data.balances).map((row) => <Text key={`${row.fromId}:${row.toId}`} style={styles.detail}>Gợi ý {row.from} trả {row.to} {formatVnd(row.amount)}</Text>)}
        <Link href={{ pathname: "/trip/settlement", params: { tripId } }} style={styles.link}>Trả VietQR</Link>
      </View>
    </>}
    {expenses.data && <View style={styles.card}>
      <Text accessibilityRole="header" style={styles.label}>Chi phí thực tế đã thanh toán</Text>
      {expenses.data.length === 0 && <Text style={styles.text}>Chuyến chưa có khoản chi.</Text>}
      {expenses.data.map((expense) => <View key={expense.id} style={local.ledgerRow}>
        <View style={styles.row}>
          <Text style={local.person}>{expense.title}</Text><Text style={styles.label}>{formatVnd(expense.amount)}</Text>
        </View>
        <Text style={styles.detail}>Người trả · {name(expense.paidByMemberId)}</Text>
        {expense.shares.map((share) => <Text key={share.memberId} style={styles.detail}>{name(share.memberId)} · {formatVnd(share.amount)}</Text>)}
        {trip && trip.status !== "cancelled" && tripId && <Link href={{ pathname: "/trip/expense", params: { tripId, expenseId: expense.id } }} style={styles.link}>Sửa {expense.title}</Link>}
      </View>)}
    </View>}
  </PreviewLayout>;
}

const local = StyleSheet.create({
  summary: { backgroundColor: stitchColors.mint },
  metrics: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  metric: { flex: 1, minWidth: 126, padding: 12, borderRadius: 16, backgroundColor: stitchColors.card, gap: 5 },
  ledgerRow: { backgroundColor: stitchColors.low, borderRadius: 15, padding: 12, gap: 5 },
  person: { flex: 1, color: stitchColors.ink, fontSize: 15, fontWeight: "700", minWidth: 90 },
  debt: { backgroundColor: stitchColors.amberSurface, color: stitchColors.amber },
  progressTrack: { height: 9, borderRadius: 8, overflow: "hidden", backgroundColor: stitchColors.high },
  progress: { height: 9, borderRadius: 8, backgroundColor: stitchColors.primary },
});
