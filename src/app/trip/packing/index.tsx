import { Link, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { useTestSession } from "@/features/account/TestSessionProvider";
import { PreviewButton, PreviewLayout, previewStyles as styles, stitchColors } from "@/features/stitch-preview/PreviewLayout";
import { TripPageState } from "@/features/trips/TripPageState";
import { TripSectionTabs } from "@/features/trips/TripSectionTabs";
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
  const packed = packing.data?.filter((item) => item.isPacked).length ?? 0;
  const total = packing.data?.length ?? 0;
  const percent = total ? Math.round(packed * 100 / total) : 0;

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

  return <PreviewLayout title="Danh sách hành lý" subtitle={trip?.title ?? "Đồ dùng theo chuyến"} backHref={tripId ? { pathname: "/trip", params: { tripId } } : "/trip"} backLabel="Chuyến đi" tab="trip" tripId={trip?.id}>
    <TripPageState authenticated={authenticated} tripId={tripId} loading={packing.loading} error={packing.error} reload={() => void packing.reload()} />
    {trip && <TripSectionTabs tripId={trip.id} active="packing" />}
    {packing.data && <View style={styles.card}>
      <View style={local.progressHeader}>
        <Text accessibilityRole="header" style={styles.label}>Tiến độ chuẩn bị</Text>
        <Text style={styles.badge}>{percent}%</Text>
      </View>
      <Text style={styles.detail}>Đã chuẩn bị {packed}/{total} đồ dùng</Text>
      <View accessibilityRole="progressbar" accessibilityLabel="Tiến độ chuẩn bị" accessibilityValue={{ min: 0, max: 100, now: percent }} style={local.track}>
        <View style={[local.progress, { width: `${percent}%` }]} />
      </View>
    </View>}
    {trip?.membershipRole === "owner" && trip.status !== "cancelled" && tripId && <Link href={{ pathname: "/trip/packing/new", params: { tripId } }} style={styles.link}>Thêm đồ dùng</Link>}
    {packing.data && <View style={styles.row}>{filters.map(({ id, name }) => <PreviewButton key={id} label={name} secondary={filter !== id} onPress={() => setFilter(id)} />)}</View>}
    {items?.length === 0 && <Text style={styles.text}>Không có đồ dùng trong nhóm này.</Text>}
    {items?.map((item) => <View key={item.id} style={styles.card}>
      <Text style={styles.label}>{item.title}</Text>
      <Text style={styles.detail}>{trip?.members.find(({ id }) => id === item.assigneeMemberId)?.displayName ?? "Chưa phân công"}</Text>
      <View style={styles.row}><Text style={item.isPacked ? styles.badge : styles.detail}>{item.isPacked ? "Đã chuẩn bị" : "Chưa chuẩn bị"}</Text></View>
      {trip && trip.status !== "cancelled" && (trip.membershipRole === "owner" || item.assigneeMemberId !== null) && <PreviewButton label={item.isPacked ? `Bỏ đánh dấu ${item.title}` : `Đánh dấu ${item.title}`} secondary disabled={busy} onPress={() => void toggle(item)} />}
      {trip?.membershipRole === "owner" && trip.status !== "cancelled" && <Link href={{ pathname: "/trip/packing/new", params: { tripId: trip.id, itemId: item.id } }} style={styles.link}>Sửa hoặc phân công lại</Link>}
    </View>)}
    {error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
  </PreviewLayout>;
}

const local = StyleSheet.create({
  progressHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  track: { height: 8, backgroundColor: stitchColors.high, borderRadius: 6, overflow: "hidden" },
  progress: { height: 8, backgroundColor: stitchColors.primary, borderRadius: 6 },
});
