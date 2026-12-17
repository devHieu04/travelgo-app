import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { useSession } from "@/features/account/SessionProvider";
import { PreviewLayout, previewStyles as styles, stitchColors } from "@/features/stitch-preview/PreviewLayout";
import { InternalLink } from "@/features/stitch-preview/InternalLink";
import { expenseCategories, formatExpenseDate } from "@/features/trips/expensePresentation";
import { HolidayAdvisories } from "@/features/trips/HolidayAdvisories";
import { TripBudgetOverview } from "@/features/trips/TripBudgetOverview";
import { TripPageState } from "@/features/trips/TripPageState";
import { TripSectionTabs } from "@/features/trips/TripSectionTabs";
import { formatVnd, type Budget, type Expense, type Settlement, type TripDetail } from "@/features/trips/tripTypes";
import { useTripData } from "@/features/trips/useTripData";
import { newId } from "@/lib/id";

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

function categoryOf(expense: Expense) {
  return Object.hasOwn(expenseCategories, expense.category) ? expense.category : "other";
}

function SpendingBreakdown({ expenses }: { expenses: Expense[] }) {
  const totals = new Map<string, number>();
  for (const expense of expenses) {
    const category = categoryOf(expense);
    totals.set(category, (totals.get(category) ?? 0) + expense.amount);
  }
  const lines = Array.from(totals).sort((a, b) => b[1] - a[1]);
  const total = lines.reduce((sum, [, amount]) => sum + amount, 0);
  return <View style={styles.card}>
    <View style={local.spread}>
      <Text accessibilityRole="header" style={local.sectionTitle}>Phân bổ chi tiêu</Text>
      <Text style={styles.detail}>Tổng chi: {formatVnd(total)}</Text>
    </View>
    {!lines.length && <Text style={styles.detail}>Chưa có khoản chi để phân bổ.</Text>}
    {!!lines.length && <View style={local.allocationTrack} aria-hidden>
      {lines.map(([key, amount]) => <View key={key} style={{ flex: amount, backgroundColor: expenseCategories[key].color }} />)}
    </View>}
    <View style={local.tiles}>{lines.map(([key, amount]) => <View key={key} style={local.categoryTile}>
      <View style={styles.row}><View style={[local.categoryDot, { backgroundColor: expenseCategories[key].color }]} /><Text style={styles.detail}>{expenseCategories[key].label}</Text></View>
      <Text style={styles.label}>{formatVnd(amount)} <Text style={styles.detail}>· {total ? Math.round(amount / total * 100) : 0}%</Text></Text>
    </View>)}</View>
  </View>;
}

function ExpenseLedger({ expenses, trip, name }: { expenses: Expense[]; trip?: TripDetail; name: (id: string) => string }) {
  const [filter, setFilter] = useState("all");
  const available = new Set(expenses.map(categoryOf));
  const filtered = filter === "all" ? expenses : expenses.filter((expense) => categoryOf(expense) === filter);
  const filters = [["all", "Tất cả"], ...Object.entries(expenseCategories).filter(([key]) => available.has(key) || key === filter).map(([key, category]) => [key, category.label])];
  return <View style={styles.card}>
    <View style={local.spread}>
      <Text accessibilityRole="header" style={local.sectionTitle}>Danh sách khoản chi</Text>
      <Text style={styles.badge}>{expenses.length} khoản</Text>
    </View>
    {!!available.size && <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={local.filters}>
      {filters.map(([key, label]) => <Pressable key={key} accessibilityRole="button" accessibilityState={{ selected: filter === key }}
        onPress={() => setFilter(key)} style={[local.filter, filter === key && local.selectedFilter]}>
        <Text style={[styles.label, filter === key && local.selectedText]}>{label}</Text>
      </Pressable>)}
    </ScrollView>}
    {!filtered.length && <Text style={styles.text}>{filter === "all" ? "Chuyến chưa có khoản chi." : "Không có khoản chi trong danh mục này."}</Text>}
    {filtered.map((expense) => {
      const category = expenseCategories[categoryOf(expense)];
      return <View key={expense.id} style={local.ledgerRow}>
        <View style={local.expenseHeading}>
          <View style={local.expenseTitle}>
            <Text style={[styles.badge, { color: category.color }]}>{category.label}</Text>
            <Text style={local.person}>{expense.title}</Text>
            <Text style={styles.detail}>{formatExpenseDate(expense.spentAt)}</Text>
          </View>
          <View style={local.amountColumn}>
            <Text style={local.balance}>{formatVnd(expense.amount)}</Text>
            <Text style={styles.detail}>{expense.splitMethod === "equal" ? "Chia đều" : "Chia cụ thể"} {expense.shares.length} người</Text>
          </View>
        </View>
        <View style={[local.spread, local.payer]}>
          <Text style={styles.detail}>Người thanh toán</Text><Text style={styles.label}>{name(expense.paidByMemberId)}</Text>
        </View>
        {expense.shares.map((share) => <View key={share.memberId} style={local.spread}>
          <Text style={styles.detail}>{name(share.memberId)}</Text><Text style={styles.label}>{formatVnd(share.amount)}</Text>
        </View>)}
        {trip && trip.status !== "cancelled" && (trip.membershipRole === "owner" || expense.createdByMemberId === trip.currentMemberId) && <InternalLink href={{ pathname: "/trip/expense", params: { tripId: trip.id, expenseId: expense.id } }} style={styles.link}>Sửa hoặc xoá {expense.title}</InternalLink>}
        {expense.note && <Text style={styles.detail}>{expense.note}</Text>}
      </View>;
    })}
  </View>;
}

export default function BudgetScreen() {
  const { tripId, saved } = useLocalSearchParams<{ tripId?: string; saved?: string }>();
  const { authenticated } = useSession();
  const tripData = useTripData<TripDetail>(tripId);
  const trip = tripData.data;
  const budget = useTripData<Budget>(tripId, "/budget");
  const expenses = useTripData<Expense[]>(tripId, "/expenses");
  const settled = budget.data?.balances.some(({ settledPaid }) => settledPaid > 0);
  const fullySettled = settled && budget.data?.balances.every(({ balance }) => balance === 0);
  const readError = tripData.error ?? budget.error ?? expenses.error;
  const loading = tripData.loading || budget.loading || expenses.loading;
  const { tripRequest } = useSession();
  const history = useTripData<Settlement[]>(tripId, "/settlements");
  const [justSettled, setJustSettled] = useState<number>();
  const [settleError, setSettleError] = useState<string>();
  const nameById = (id: string) => budget.data?.balances.find((b) => b.memberId === id)?.displayName ?? "Thành viên";
  const transfers = budget.data
    ? budget.data.suggestedTransfers?.map((t) => ({ from: nameById(t.fromMemberId), to: nameById(t.toMemberId), fromId: t.fromMemberId, toId: t.toMemberId, amount: t.amount })) ?? suggestedTransfers(budget.data.balances)
    : [];

  async function refreshLedger() {
    await Promise.all([budget.reload(), history.reload()]);
  }

  async function markPaid(row: { fromId: string; toId: string; amount: number }) {
    if (!tripId) return;
    setSettleError(undefined);
    setJustSettled(undefined);
    try {
      await tripRequest(`/trips/${tripId}/settlements`, "POST", { id: newId(), fromMemberId: row.fromId, toMemberId: row.toId, amount: row.amount });
      setJustSettled(row.amount);
      await refreshLedger();
    } catch (failure) {
      setSettleError(failure instanceof Error ? failure.message : "Chưa ghi nhận được khoản trả.");
    }
  }

  async function undo(settlementId: string) {
    if (!tripId) return;
    setSettleError(undefined);
    setJustSettled(undefined);
    try {
      await tripRequest(`/trips/${tripId}/settlements/${settlementId}`, "DELETE");
      await refreshLedger();
    } catch (failure) {
      setSettleError(failure instanceof Error ? failure.message : "Chưa hoàn tác được.");
    }
  }
  const names = new Map(budget.data?.balances.map(({ memberId, displayName }) => [memberId, displayName]));
  const name = (id: string) => names.get(id) ?? trip?.members.find((member) => member.id === id)?.displayName ?? "Thành viên";
  const paidBy = new Map<string, number>();
  for (const expense of expenses.data ?? []) paidBy.set(expense.paidByMemberId, (paidBy.get(expense.paidByMemberId) ?? 0) + expense.amount);

  return <PreviewLayout title="Ngân sách và chia tiền" subtitle="Theo dõi ngân sách và chi phí của chuyến đi" backHref={tripId ? { pathname: "/trip", params: { tripId } } : "/trip"} backLabel="Quay lại"
    hero={trip && <View style={local.tripHeading}>
      <Text style={styles.badge}>{trip.daysCount} ngày{trip.startDate ? ` · ${trip.startDate.split("-").reverse().join("/")}` : ""}</Text>
      <Text accessibilityRole="header" style={local.sectionTitle}>{trip.title}</Text>
      <Text style={styles.detail}>{trip.members.length} thành viên{trip.members.length > 0 ? `: ${trip.members.map(({ displayName }) => displayName).join(", ")}` : ""}</Text>
    </View>}>
    {trip && <TripSectionTabs tripId={trip.id} active="budget" />}
    <TripPageState screen="budget" tripId={tripId} authenticated={authenticated} loading={loading} error={readError} reload={() => void Promise.all([tripData.reload(), budget.reload(), expenses.reload()])} />
    {!!saved && expenses.data?.some(({ id }) => id === saved) && <View style={styles.successBanner}><Text accessibilityRole="alert" style={styles.success}>Đã lưu khoản chi.</Text></View>}
    {!!saved && (budget.error || expenses.error) && <Text style={styles.detail}>Khoản chi đã được ghi. Chưa tải lại được đầy đủ sổ chi.</Text>}
    {budget.data && tripId && <>
      {tripId!=="demo"&&<InternalLink href={{pathname:"/trip/fund",params:{tripId}}} style={local.secondaryAction}>Quỹ nhóm · Góp và chi chung ›</InternalLink>}
      <TripBudgetOverview budget={budget.data} trip={trip} showDetails>
        <View style={styles.row}>
          {trip && trip.status !== "cancelled" && <InternalLink href={{ pathname: "/trip/expense", params: { tripId } }} style={local.action}>+ Thêm khoản chi</InternalLink>}
          <InternalLink href={{ pathname: "/trip/estimate", params: { tripId, from: "budget" } }} style={local.secondaryAction}>Dự trù ngân sách</InternalLink>
        </View>
      </TripBudgetOverview>
      <View style={styles.card}>
        <View style={local.spread}>
          <Text accessibilityRole="header" style={local.sectionTitle}>Quyết toán nhóm</Text>
          {transfers.length > 0 && <Text style={[styles.badge, local.debt]}>{transfers.length} khoản chờ</Text>}
        </View>
        <Text style={styles.detail}>Quyết toán tạm tính theo sổ chi</Text>
        {budget.data?.sepaySandbox && <Text style={styles.label}>SePay Sandbox · Chỉ mô phỏng, không chuyển tiền thật.</Text>}
        {settled && <View style={styles.successBanner}><Text style={styles.success}>{fullySettled ? "Đã quyết toán theo sổ chi." : "Đã ghi nhận các khoản trả trong sổ chi."}</Text></View>}
        {budget.data.balances.length === 0 && <Text style={styles.text}>Chưa có số dư thành viên.</Text>}
        <View style={local.tiles}>{budget.data.balances.map((row) => <View key={row.memberId} style={local.memberTile}>
          <View style={local.memberHeading}>
            <View style={local.initials} aria-hidden><Text style={styles.label}>{row.displayName.trim().split(/\s+/).slice(-2).map((part) => Array.from(part)[0]).join("").toUpperCase()}</Text></View>
            <Text style={local.memberName}>{row.displayName}</Text>
          </View>
          {expenses.data && <Text style={styles.detail}>Đã chi {formatVnd(paidBy.get(row.memberId) ?? 0)}</Text>}
          <Text style={[local.balance, row.balance < 0 && local.negative]}>{row.balance === 0 ? "Cân bằng" : row.balance > 0 ? `Được nhận ${formatVnd(row.balance)}` : `Cần trả ${formatVnd(-row.balance)}`}</Text>
          {row.settledPaid > 0 && <Text style={styles.detail}>Khoản trả đã ghi nhận · {formatVnd(row.settledPaid)}</Text>}
        </View>)}</View>
        {transfers.length > 0 && <View style={local.transfer}>
          <Text style={styles.label}>Cách trả ít lần chuyển nhất</Text>
          {transfers.map((row) => {
            const canRecord = trip && trip.status !== "cancelled" && (trip.membershipRole === "owner" || trip.currentMemberId === row.fromId || trip.currentMemberId === row.toId);
            return <View key={`${row.fromId}:${row.toId}`} style={local.transferRow}>
              <View style={local.spread}>
                <Text style={styles.text}>{row.from} trả {row.to}</Text><Text style={local.balance}>{formatVnd(row.amount)}</Text>
              </View>
              {canRecord && <View style={styles.row}>
                <InternalLink href={{ pathname: "/trip/settlement", params: { tripId, from: row.fromId, to: row.toId, amount: String(row.amount) } }} style={local.secondaryAction}>{budget.data?.sepaySandbox ? "Thử với SePay Sandbox" : "Trả bằng VietQR"}</InternalLink>
                {!budget.data?.sepaySandbox && <Text accessibilityRole="button" style={styles.link} onPress={() => void markPaid(row)}>Đánh dấu đã trả</Text>}
              </View>}
            </View>;
          })}
        </View>}
        {justSettled && <View style={styles.successBanner}><Text accessibilityRole="alert" style={styles.success}>Đã ghi nhận khoản trả {formatVnd(justSettled)}.</Text></View>}
        {settleError && <Text accessibilityRole="alert" style={styles.error}>{settleError}</Text>}
        {!!history.data?.length && <View style={local.transfer}>
          <Text style={styles.label}>Đã chuyển khoản</Text>
          {history.data.map((row) => {
            const canUndo = trip && (trip.membershipRole === "owner" || [row.fromMemberId, row.toMemberId, row.createdByMemberId].includes(trip.currentMemberId ?? ""));
            return <View key={row.id} style={local.transferRow}>
              <View style={local.spread}>
                <Text style={styles.text}>{name(row.fromMemberId)} → {name(row.toMemberId)}</Text><Text style={local.balance}>{formatVnd(row.amount)}</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.detail}>{new Date(row.settledAt).toLocaleDateString("vi-VN")}</Text>
                <InternalLink href={{ pathname: "/trip/receipt", params: { tripId, settlementId: row.id } }} style={styles.link}>{row.sepaySandbox ? "Biên lai thử nghiệm" : "Biên lai"}</InternalLink>
                {!row.sepaySandbox && canUndo && <Text accessibilityRole="button" style={[styles.link, local.undo]} onPress={() => void undo(row.id)}>Hoàn tác</Text>}
              </View>
            </View>;
          })}
        </View>}
      </View>
      <HolidayAdvisories tripId={tripId} />
    </>}
    {expenses.data && <>
      <SpendingBreakdown expenses={expenses.data} />
      <ExpenseLedger key={tripId} expenses={expenses.data} trip={trip} name={name} />
      {trip && trip.status !== "cancelled" && <InternalLink href={{ pathname: "/trip/expense", params: { tripId: trip.id } }} style={[local.action, local.footerAction]}>Thêm khoản chi mới</InternalLink>}
    </>}
  </PreviewLayout>;
}

const local = StyleSheet.create({
  tripHeading: { gap: 6, alignItems: "flex-start", padding: 16, backgroundColor: stitchColors.low, borderRadius: 20 },
  sectionTitle: { color: stitchColors.ink, fontSize: 20, fontWeight: "800" },
  action: { backgroundColor: stitchColors.primary, color: stitchColors.card, borderRadius: 22, overflow: "hidden", minHeight: 44, paddingHorizontal: 14, paddingVertical: 12, fontWeight: "800" },
  secondaryAction: { backgroundColor: stitchColors.high, color: stitchColors.primaryDark, borderRadius: 22, overflow: "hidden", minHeight: 44, paddingHorizontal: 14, paddingVertical: 12, fontWeight: "700", alignSelf: "flex-start" },
  footerAction: { textAlign: "center" },
  ledgerRow: { borderColor: stitchColors.outline, borderWidth: 1, borderRadius: 20, padding: 12, gap: 10 },
  spread: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 },
  tiles: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  memberTile: { alignSelf: "stretch", flexGrow: 1, flexBasis: 122, padding: 10, borderRadius: 18, backgroundColor: stitchColors.low, gap: 6 },
  memberHeading: { flexDirection: "row", alignItems: "center", gap: 6 },
  memberName: { flex: 1, color: stitchColors.ink, fontSize: 14, fontWeight: "700" },
  initials: { width: 30, height: 30, borderRadius: 15, alignItems: "center", justifyContent: "center", backgroundColor: stitchColors.mint },
  transfer: { padding: 12, borderRadius: 18, backgroundColor: stitchColors.low, gap: 8 },
  transferRow: { gap: 4, paddingVertical: 4 },
  undo: { color: stitchColors.error },
  balance: { color: stitchColors.primaryDark, fontSize: 15, fontWeight: "800" },
  negative: { color: stitchColors.amber },
  categoryTile: { flexGrow: 1, flexBasis: 120, padding: 10, borderRadius: 14, backgroundColor: stitchColors.low, gap: 4 },
  expenseHeading: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 8 },
  expenseTitle: { flex: 1, alignItems: "flex-start", gap: 4 },
  amountColumn: { alignItems: "flex-end", gap: 4 },
  payer: { backgroundColor: stitchColors.low, borderRadius: 12, padding: 8 },
  allocationTrack: { flexDirection: "row", height: 12, overflow: "hidden", borderRadius: 8 },
  categoryDot: { width: 10, height: 10, borderRadius: 5 },
  filters: { gap: 8 },
  filter: { minHeight: 44, justifyContent: "center", paddingHorizontal: 12, borderRadius: 22, backgroundColor: stitchColors.low },
  selectedFilter: { backgroundColor: stitchColors.primary },
  selectedText: { color: stitchColors.card },
  person: { color: stitchColors.ink, fontSize: 15, fontWeight: "700" },
  debt: { backgroundColor: stitchColors.amberSurface, color: stitchColors.amber },
});
