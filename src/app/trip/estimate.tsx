import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";

import { useTestSession } from "@/features/account/TestSessionProvider";
import { PreviewButton, PreviewLayout, previewStyles as styles, stitchColors } from "@/features/stitch-preview/PreviewLayout";
import { InternalLink } from "@/features/stitch-preview/InternalLink";
import { HolidayAdvisories } from "@/features/trips/HolidayAdvisories";
import { TripBudgetOverview } from "@/features/trips/TripBudgetOverview";
import { TripPageState } from "@/features/trips/TripPageState";
import { formatVnd, type Budget, type Expense, type ItineraryItem, type TripDetail } from "@/features/trips/tripTypes";
import { useTripData } from "@/features/trips/useTripData";

export default function EstimateScreen() {
  const { tripId, itemId, from } = useLocalSearchParams<{ tripId?: string; itemId?: string; from?: string }>();
  const fromBudget = from === "budget";
  const backHref = !tripId ? "/trip" as const : fromBudget
    ? itemId
      ? { pathname: "/trip/estimate" as const, params: { tripId, from } }
      : { pathname: "/trip/budget" as const, params: { tripId } }
    : { pathname: "/trip" as const, params: { tripId } };
  const backLabel = fromBudget && tripId ? itemId ? "Quay lại danh sách dự trù" : "Quay lại sổ chi" : "Về chuyến đi";
  const { authenticated, tripRequest } = useTestSession();
  const itinerary = useTripData<ItineraryItem[]>(tripId, "/itinerary");
  const budget = useTripData<Budget>(tripId, "/budget");
  const expenses = useTripData<Expense[]>(tripId, "/expenses");
  const tripData = useTripData<TripDetail>(tripId);
  const trip = tripData.data;
  const [draft, setDraft] = useState<{ id: string; value: string }>();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string>();
  const [error, setError] = useState<string>();
  const item = itinerary.data?.find(({ id }) => id === itemId);
  const editable = trip?.membershipRole === "owner" && trip.status === "planning";
  const amount = item && draft?.id === item.id ? draft.value : item?.estCostPerPerson?.toString() ?? "";
  const readError = tripData.error ?? itinerary.error ?? budget.error ?? expenses.error;
  const loading = tripData.loading || itinerary.loading || budget.loading || expenses.loading;

  async function save() {
    if (!tripId || !item || busy || !editable) return;
    const value = amount ? Number(amount) : null;
    if (value !== null && (!/^\d+$/.test(amount) || !Number.isSafeInteger(value))) { setError("Dự trù phải là số nguyên VND."); return; }
    setBusy(true);
    setError(undefined);
    setNotice(undefined);
    try {
      if (tripId === "demo") {
        setNotice("Đã lưu dự trù theo người.");
        return;
      }
      await tripRequest(`/trips/${tripId}/itinerary/${item.id}`, "PATCH", { estCostPerPerson: value });
      setDraft(undefined);
      setNotice("Đã lưu dự trù theo người.");
      await Promise.all([itinerary.reload(), budget.reload()]);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Chưa lưu được dự trù.");
    } finally { setBusy(false); }
  }

  return <PreviewLayout title="Dự trù kinh phí" subtitle="Kế hoạch chi phí chuyến đi" backHref={backHref} backLabel={backLabel} dismissBack tab={fromBudget ? "budget" : "trip"} tripId={tripId}
    hero={trip && <View style={styles.row}><Text style={styles.badge}>{trip.title}</Text><Text style={styles.badge}>{trip.members.length} thành viên</Text></View>}>
    <TripPageState screen="estimate" authenticated={authenticated} tripId={tripId} itemId={itemId} from={fromBudget ? "budget" : undefined} loading={loading} error={readError} reload={() => void Promise.all([tripData.reload(), itinerary.reload(), budget.reload(), expenses.reload()])} />
    {budget.data && <TripBudgetOverview budget={budget.data} trip={trip} />}
    {itinerary.data && !itemId && <>
      <View style={local.split}>
        <Text accessibilityRole="header" style={local.heading}>Kế hoạch dự trù sắp tới</Text>
        {budget.data && <View><Text style={styles.detail}>Tổng dự trù theo người</Text><Text style={local.amount}>{budget.data.estimatedPerPerson === null ? "Chưa có" : formatVnd(budget.data.estimatedPerPerson)}</Text></View>}
      </View>
      {itinerary.data.length === 0 && <View style={styles.card}><Text style={styles.text}>Chuyến chưa có hoạt động để dự trù.</Text></View>}
      {itinerary.data.map((entry) => <View key={entry.id} style={styles.card}>
        <View style={styles.row}><Text style={styles.badge}>Dự trù ngân sách</Text><Text style={styles.detail}>Ngày {entry.dayIndex}</Text></View>
        <View style={local.split}>
          <InternalLink href={{ pathname: "/trip/estimate", params: { tripId, itemId: entry.id, ...(fromBudget && { from }) } }} style={local.itemLink}>{entry.title}</InternalLink>
          <Text style={local.amount}>{entry.estCostPerPerson === null ? "Chưa có dự trù" : formatVnd(entry.estCostPerPerson)}</Text>
        </View>
      </View>)}
    </>}
    {itinerary.data && itemId && !item && <View style={styles.card}><Text accessibilityRole="alert" style={styles.error}>Không tìm thấy mục lịch trình.</Text></View>}
    {item && <View style={styles.card}>
      <View style={styles.row}><Text style={styles.badge}>Dự trù ngân sách</Text><Text style={styles.detail}>Ngày {item.dayIndex}</Text></View>
      <Text accessibilityRole="header" style={local.heading}>{item.title}</Text>
      <View style={local.estimateField}>
        <Text style={styles.label}>Dự trù mỗi người</Text>
        {editable
          ? <TextInput accessibilityLabel="Dự trù mỗi người" value={amount} keyboardType="number-pad" editable={!busy} onChangeText={(value) => { setDraft({ id: item.id, value }); setError(undefined); setNotice(undefined); }} style={styles.input} />
          : <Text style={styles.text}>{item.estCostPerPerson === null ? "Chưa có dự trù" : formatVnd(item.estCostPerPerson)}</Text>}
      </View>
      {error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
      {notice && <View style={styles.successBanner}><Text accessibilityRole="alert" style={styles.success}>{notice}</Text></View>}
      {editable && <View style={styles.row}>
        <InternalLink href={backHref} style={styles.link}>Hủy</InternalLink>
        <PreviewButton label={busy ? "Đang lưu…" : "Lưu dự trù"} disabled={busy} onPress={() => void save()} />
      </View>}
    </View>}
    {budget.data && tripId && <>
      <View style={local.split}>
        <View><Text accessibilityRole="header" style={local.heading}>Thực chi của cả chuyến</Text><Text style={styles.detail}>Chi phí thực tế đã thanh toán</Text></View>
        <Text style={local.amount}>{formatVnd(budget.data.spentTotal)}</Text>
      </View>
      {expenses.data?.length === 0 && <View style={styles.card}><Text style={styles.text}>Chuyến chưa có khoản chi.</Text></View>}
      {expenses.data?.map((expense) => <View key={expense.id} style={[styles.card, local.split]}>
        <View style={local.expenseName}>
          <Text style={styles.label}>{expense.title}</Text>
          {trip && <Text style={styles.detail}>{trip.members.find(({ id }) => id === expense.paidByMemberId)?.displayName ?? "Thành viên"} đã trả</Text>}
        </View>
        <Text style={local.amount}>{formatVnd(expense.amount)}</Text>
      </View>)}
      <View style={styles.row}>
        {trip && trip.status !== "cancelled" && (!itemId || item) && <InternalLink href={{ pathname: "/trip/expense", params: { tripId, from: "estimate", ...(item && { itemId: item.id }), ...(fromBudget && { estimateFrom: "budget" }) } }} style={local.action}>Ghi khoản thực chi riêng</InternalLink>}
        <InternalLink href={{ pathname: "/trip/budget", params: { tripId } }} style={styles.link}>Về sổ chi</InternalLink>
      </View>
    </>}
    {trip && tripId && <HolidayAdvisories tripId={tripId} />}
  </PreviewLayout>;
}

const local = StyleSheet.create({
  heading: { color: stitchColors.ink, fontSize: 18, fontWeight: "800" },
  split: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8 },
  itemLink: { color: stitchColors.primaryDark, fontSize: 16, fontWeight: "800", flexGrow: 1, flexBasis: 162, minHeight: 44, paddingVertical: 10 },
  amount: { color: stitchColors.primaryDark, fontSize: 16, fontWeight: "800" },
  estimateField: { padding: 12, gap: 8, backgroundColor: stitchColors.low, borderRadius: 16 },
  action: { backgroundColor: stitchColors.primary, color: stitchColors.card, borderRadius: 22, overflow: "hidden", minHeight: 44, paddingHorizontal: 14, paddingVertical: 12, fontWeight: "800" },
  expenseName: { flex: 1, gap: 4 },
});
