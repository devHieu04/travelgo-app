import { Link, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";

import { useTestSession } from "@/features/account/TestSessionProvider";
import { PreviewButton, PreviewLayout, previewStyles as styles } from "@/features/stitch-preview/PreviewLayout";
import { TripPageState } from "@/features/trips/TripPageState";
import type { PackingItem, TripDetail } from "@/features/trips/tripTypes";
import { useTripData } from "@/features/trips/useTripData";

const filters = [{ id: "all", name: "Tất cả" }, { id: "pending", name: "Chưa chuẩn bị" }, { id: "packed", name: "Đã chuẩn bị" }] as const;

export default function PackingScreen() {
  const { tripId } = useLocalSearchParams<{ tripId?: string }>();
  const { authenticated, tripRequest } = useTestSession();
  const packing = useTripData<PackingItem[]>(tripId, "/packing-items");
  const { data: trip } = useTripData<TripDetail>(tripId);
  const [filter, setFilter] = useState<(typeof filters)[number]["id"]>("all");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const items = packing.data?.filter((item) => filter === "all" || item.isPacked === (filter === "packed"));

  async function toggle(item: PackingItem) {
    if (!tripId || busy) return;
    setBusy(true);
    setError(undefined);
    try {
      await tripRequest(`/trips/${tripId}/packing-items/${item.id}`, "PATCH", { isPacked: !item.isPacked });
      await packing.reload();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Chưa cập nhật được hành lý.");
    } finally {
      setBusy(false);
    }
  }

  return <PreviewLayout title="Danh sách hành lý" subtitle={trip?.title ?? "Đồ dùng theo chuyến"} backHref={tripId ? { pathname: "/trip", params: { tripId } } : "/trip"} backLabel="Chuyến đi" notice="Hành lý">
    <TripPageState authenticated={authenticated} tripId={tripId} loading={packing.loading} error={packing.error} reload={() => void packing.reload()} />
    {trip?.membershipRole === "owner" && trip.status !== "cancelled" && tripId && <Link href={{ pathname: "/trip/packing/new", params: { tripId } }} style={styles.link}>Thêm đồ dùng</Link>}
    {packing.data && <View style={styles.row}>{filters.map(({ id, name }) => <PreviewButton key={id} label={name} secondary={filter !== id} onPress={() => setFilter(id)} />)}</View>}
    {items?.length === 0 && <Text style={styles.text}>Không có đồ dùng trong nhóm này.</Text>}
    {items?.map((item) => <View key={item.id} style={styles.card}>
      <Text style={styles.label}>{item.title}</Text>
      <Text style={styles.detail}>{trip?.members.find(({ id }) => id === item.assigneeMemberId)?.displayName ?? "Chưa phân công"}</Text>
      <Text style={styles.text}>{item.isPacked ? "Đã chuẩn bị" : "Chưa chuẩn bị"}</Text>
      {trip && trip.status !== "cancelled" && (trip.membershipRole === "owner" || item.assigneeMemberId !== null) && <PreviewButton label={item.isPacked ? `Bỏ đánh dấu ${item.title}` : `Đánh dấu ${item.title}`} secondary disabled={busy} onPress={() => void toggle(item)} />}
      {trip?.membershipRole === "owner" && trip.status !== "cancelled" && <Link href={{ pathname: "/trip/packing/new", params: { tripId: trip.id, itemId: item.id } }} style={styles.link}>Sửa hoặc phân công lại</Link>}
    </View>)}
    {error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
  </PreviewLayout>;
}
