import { Link, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Text, TextInput, View } from "react-native";

import { useTestSession } from "@/features/account/TestSessionProvider";
import { PreviewButton, PreviewLayout, previewStyles as styles } from "@/features/stitch-preview/PreviewLayout";
import { HolidayAdvisories } from "@/features/trips/HolidayAdvisories";
import { TripPageState } from "@/features/trips/TripPageState";
import { formatVnd, type Budget, type ItineraryItem, type TripDetail } from "@/features/trips/tripTypes";
import { useTripData } from "@/features/trips/useTripData";

export default function EstimateScreen() {
  const { tripId, itemId } = useLocalSearchParams<{ tripId?: string; itemId?: string }>();
  const { authenticated, tripRequest } = useTestSession();
  const itinerary = useTripData<ItineraryItem[]>(tripId, "/itinerary");
  const budget = useTripData<Budget>(tripId, "/budget");
  const { data: trip } = useTripData<TripDetail>(tripId);
  const [draft, setDraft] = useState<{ id: string; value: string }>();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string>();
  const [error, setError] = useState<string>();
  const item = itinerary.data?.find(({ id }) => id === itemId);
  const editable = trip?.membershipRole === "owner" && trip.status === "planning";
  const amount = item && draft?.id === item.id ? draft.value : item?.estCostPerPerson?.toString() ?? "";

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

  return <PreviewLayout title="Dự trù kinh phí" subtitle={item?.title ?? trip?.title ?? "Dự trù theo hoạt động"} backHref={tripId ? { pathname: "/trip", params: { tripId } } : "/trip"} backLabel="Về chuyến đi" tab="budget" tripId={tripId}>
    <TripPageState authenticated={authenticated} tripId={tripId} loading={itinerary.loading} error={itinerary.error} reload={() => void itinerary.reload()} />
    {budget.data && <View style={styles.successBanner}>
      <Text accessibilityRole="header" style={styles.label}>Tổng dự trù theo người</Text>
      <Text style={styles.title}>{budget.data.estimatedPerPerson === null ? "Chưa có" : formatVnd(budget.data.estimatedPerPerson)}</Text>
    </View>}
    {itinerary.data && !itemId && <View style={styles.card}>
      {itinerary.data.length === 0 && <Text style={styles.text}>Chuyến chưa có hoạt động để dự trù.</Text>}
      {itinerary.data.map((entry) => <Link key={entry.id} href={{ pathname: "/trip/estimate", params: { tripId, itemId: entry.id } }} style={styles.link}>{entry.title}</Link>)}
    </View>}
    {itinerary.data && itemId && !item && <Text style={styles.error}>Không tìm thấy mục lịch trình.</Text>}
    {item && <View style={styles.card}>
      <Text style={styles.label}>Dự trù mỗi người</Text>
      {editable ? <>
        <TextInput accessibilityLabel="Dự trù mỗi người" value={amount} keyboardType="number-pad" editable={!busy} onChangeText={(value) => setDraft({ id: item.id, value })} style={styles.input} />
        <PreviewButton label="Lưu dự trù" disabled={busy} onPress={() => void save()} />
      </> : <Text style={styles.text}>{item.estCostPerPerson === null ? "Chưa có dự trù" : formatVnd(item.estCostPerPerson)}</Text>}
    </View>}
    {budget.data && tripId && <View style={styles.card}>
      <Text accessibilityRole="header" style={styles.label}>Thực chi của cả chuyến</Text>
      <Text style={styles.title}>{formatVnd(budget.data.spentTotal)}</Text>
      <Link href={{ pathname: "/trip/expense", params: { tripId } }} style={styles.link}>Ghi khoản thực chi riêng</Link>
      <Link href={{ pathname: "/trip/budget", params: { tripId } }} style={styles.link}>Về sổ chi</Link>
    </View>}
    {budget.error && <Text accessibilityRole="alert" style={styles.error}>{budget.error}</Text>}
    {trip && tripId && <HolidayAdvisories tripId={tripId} />}
    {notice && <View style={styles.successBanner}><Text accessibilityRole="alert" style={styles.success}>{notice}</Text></View>}
    {error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
  </PreviewLayout>;
}
