import { Link, useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";

import { useTestSession } from "@/features/account/TestSessionProvider";
import { PreviewLayout, previewStyles as styles } from "@/features/stitch-preview/PreviewLayout";
import { HolidayAdvisories } from "@/features/trips/HolidayAdvisories";
import { TripPageState } from "@/features/trips/TripPageState";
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
  const names = new Map(budget.data?.balances.map(({ memberId, displayName }) => [memberId, displayName]));
  const name = (id: string) => names.get(id) ?? "Thành viên";

  return <PreviewLayout title="Ngân sách và chia tiền" subtitle={trip?.title ?? "Ngân sách theo chuyến đi"} backHref={tripId ? { pathname: "/trip", params: { tripId } } : "/trip"} backLabel="Về chuyến đi" notice="Sổ chi">
    <TripPageState authenticated={authenticated} tripId={tripId} loading={budget.loading || expenses.loading} error={budget.error ?? expenses.error} reload={() => void Promise.all([budget.reload(), expenses.reload()])} />
    {!!saved && expenses.data?.some(({ id }) => id === saved) && <Text accessibilityRole="alert" style={styles.success}>Đã lưu khoản chi.</Text>}
    {!!saved && (budget.error || expenses.error) && <Text style={styles.detail}>Khoản chi đã được ghi. Chưa tải lại được đầy đủ sổ chi.</Text>}
    {budget.data && tripId && <>
      <View style={styles.card}>
        <Text style={styles.text}>Ngân sách mỗi người · {budget.data.budgetPerPerson === null ? "Chưa đặt" : formatVnd(budget.data.budgetPerPerson)}</Text>
        <Text style={styles.text}>Dự trù mỗi người · {budget.data.estimatedPerPerson === null ? "Chưa có" : formatVnd(budget.data.estimatedPerPerson)}</Text>
        <Text style={styles.label}>Thực chi của cả chuyến · {formatVnd(budget.data.spentTotal)}</Text>
        <View style={styles.row}>
          {trip && trip.status !== "cancelled" && <Link href={{ pathname: "/trip/expense", params: { tripId } }} style={styles.link}>Thêm khoản chi</Link>}
          <Link href={{ pathname: "/trip/estimate", params: { tripId } }} style={styles.link}>Dự trù kinh phí</Link>
        </View>
      </View>
      <HolidayAdvisories tripId={tripId} />
      <View style={styles.card}>
        <Text accessibilityRole="header" style={styles.label}>Số dư thành viên</Text>
        {fullySettled ? <Text style={styles.success}>Đã quyết toán theo sổ chi.</Text> : settled && <Text style={styles.success}>Đã ghi nhận các khoản trả trong sổ chi.</Text>}
        {budget.data.balances.map((row) => <View key={row.memberId} style={styles.field}>
          <Text style={styles.text}>{row.displayName} · {row.balance === 0 ? "Cân bằng" : row.balance > 0 ? `Được nhận ${formatVnd(row.balance)}` : `Cần trả ${formatVnd(-row.balance)}`}</Text>
          {row.settledPaid > 0 && <Text style={styles.detail}>Khoản trả đã ghi nhận · {formatVnd(row.settledPaid)}</Text>}
        </View>)}
        {suggestedTransfers(budget.data.balances).map((row) => <Text key={`${row.fromId}:${row.toId}`} style={styles.detail}>Gợi ý {row.from} trả {row.to} {formatVnd(row.amount)}</Text>)}
        <Link href={{ pathname: "/trip/settlement", params: { tripId } }} style={styles.link}>Thanh toán minh họa</Link>
      </View>
    </>}
    {expenses.data && <View style={styles.card}>
      <Text accessibilityRole="header" style={styles.label}>Khoản chi và phần chia</Text>
      {expenses.data.length === 0 && <Text style={styles.text}>Chuyến chưa có khoản chi.</Text>}
      {expenses.data.map((expense) => <View key={expense.id} style={styles.field}>
        <Text style={styles.label}>{expense.title} · {formatVnd(expense.amount)}</Text>
        <Text style={styles.detail}>Người trả · {name(expense.paidByMemberId)}</Text>
        {expense.shares.map((share) => <Text key={share.memberId} style={styles.detail}>{name(share.memberId)} · {formatVnd(share.amount)}</Text>)}
        {trip && trip.status !== "cancelled" && tripId && <Link href={{ pathname: "/trip/expense", params: { tripId, expenseId: expense.id } }} style={styles.link}>Sửa {expense.title}</Link>}
      </View>)}
    </View>}
  </PreviewLayout>;
}
