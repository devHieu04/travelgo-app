import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { useTestSession } from "@/features/account/TestSessionProvider";
import { TestAuthError } from "@/features/account/testAuthApi";
import { PreviewButton, PreviewLayout, previewStyles as styles, stitchColors } from "@/features/stitch-preview/PreviewLayout";
import { InternalLink } from "@/features/stitch-preview/InternalLink";
import { TripPageState } from "@/features/trips/TripPageState";
import { TripSectionTabs } from "@/features/trips/TripSectionTabs";
import type { PackingItem, TripDetail } from "@/features/trips/tripTypes";
import { useTripData } from "@/features/trips/useTripData";

const filters = [{ id: "all", name: "Tất cả" }, { id: "pending", name: "Chưa chuẩn bị" }, { id: "packed", name: "Đã chuẩn bị" }] as const;

function canTogglePacking(trip: TripDetail | undefined, item: PackingItem) {
  return !!trip && trip.status !== "cancelled" && (trip.membershipRole === "owner" ||
    (item.assigneeMemberId !== null && item.assigneeMemberId === trip.currentMemberId));
}

export default function PackingScreen() {
  const { tripId } = useLocalSearchParams<{ tripId?: string }>();
  const { authenticated, tripRequest } = useTestSession();
  const packing = useTripData<PackingItem[]>(tripId, "/packing-items");
  const tripData = useTripData<TripDetail>(tripId);
  const trip = tripData.data;
  const [filter, setFilter] = useState<(typeof filters)[number]["id"]>("all");
  const [demoPackingOverrides, setDemoPackingOverrides] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const allItems = tripId === "demo" ? packing.data?.map((item) => ({ ...item, isPacked: demoPackingOverrides[item.id] ?? item.isPacked })) : packing.data;
  const items = allItems?.filter((item) => filter === "all" || item.isPacked === (filter === "packed"));
  const packed = allItems?.filter((item) => item.isPacked).length ?? 0;
  const total = allItems?.length ?? 0;
  const percent = total ? Math.round(packed * 100 / total) : 0;

  async function toggle(item: PackingItem) {
    if (!tripId || busy || !canTogglePacking(trip, item)) return;
    setBusy(true);
    setError(undefined);
    try {
      if (tripId === "demo") {
        setDemoPackingOverrides((current) => ({ ...current, [item.id]: !item.isPacked }));
        return;
      }
      await tripRequest(`/trips/${tripId}/packing-items/${item.id}`, "PATCH", { isPacked: !item.isPacked });
      await packing.reload();
    } catch (failure) {
      setError(failure instanceof TestAuthError && failure.status === 403
        ? "Chỉ chủ chuyến hoặc thành viên được giao mới có thể đánh dấu đồ dùng này."
        : failure instanceof Error ? failure.message : "Chưa cập nhật được hành lý.");
    } finally {
      setBusy(false);
    }
  }

  return <PreviewLayout title="Danh mục Hành lý" subtitle={trip?.title ?? "Hành lý chuyến đi"} backHref={tripId ? { pathname: "/trip", params: { tripId } } : "/trip"} backLabel="Quay lại" tab="trip" tripId={tripId}>
    <TripPageState screen="packing" authenticated={authenticated} tripId={tripId} loading={tripData.loading || packing.loading} error={tripData.error ?? packing.error} reload={() => void Promise.all([tripData.reload(), packing.reload()])} />
    {trip && <TripSectionTabs tripId={trip.id} active="packing" />}
    {packing.data && <View style={styles.card}>
      <View style={local.progressHeader}>
        <Text accessibilityRole="header" style={styles.label}>Tiến độ chuẩn bị</Text>
        <Text style={styles.badge}>{percent}%</Text>
      </View>
      <Text style={styles.detail}>{packed}/{total} Đã chuẩn bị</Text>
      <View accessibilityRole="progressbar" accessibilityLabel="Tiến độ chuẩn bị" accessibilityValue={{ min: 0, max: 100, now: percent }} style={local.track}>
        <View style={[local.progress, { width: `${percent}%` }]} />
      </View>
    </View>}
    {trip?.membershipRole === "owner" && trip.status !== "cancelled" && tripId && <InternalLink href={{ pathname: "/trip/packing/new", params: { tripId } }} style={styles.link}>+ Thêm đồ dùng mới vào hành lý</InternalLink>}
    {packing.data && <View style={local.filterRow}>{filters.map(({ id, name }) => <PreviewButton key={id} label={name} secondary={filter !== id} onPress={() => setFilter(id)} />)}</View>}
    {!packing.error && items?.length === 0 && <Text style={styles.text}>{filter === "all" ? "Chuyến chưa có đồ dùng nào." : "Không có đồ dùng trong nhóm này."}</Text>}
    {items?.map((item) => <View key={item.id} style={[styles.card, local.itemCard, item.isPacked && local.itemDone]}>
      <View style={local.itemHeader}><Text style={[styles.label, item.isPacked && local.itemTitleDone]}>{item.title}</Text><Text style={item.isPacked ? styles.badge : local.pendingBadge}>{item.isPacked ? "Đã xong" : "Cần chuẩn bị"}</Text></View>
      <Text style={styles.detail}>{trip?.members.find(({ id }) => id === item.assigneeMemberId)?.displayName ?? "Chưa phân công"}</Text>
      <View style={styles.row}><Text style={item.isPacked ? styles.badge : styles.detail}>{item.isPacked ? "Đã chuẩn bị" : "Chưa chuẩn bị"}</Text></View>
      {canTogglePacking(trip, item) && <PreviewButton label={item.isPacked ? `Bỏ đánh dấu ${item.title}` : `Đánh dấu ${item.title}`} secondary disabled={busy} onPress={() => void toggle(item)} />}
      {trip?.membershipRole === "owner" && trip.status !== "cancelled" && <InternalLink href={{ pathname: "/trip/packing/new", params: { tripId: trip.id, itemId: item.id } }} style={styles.link}>Sửa hoặc phân công lại</InternalLink>}
    </View>)}
    {error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
  </PreviewLayout>;
}

const local = StyleSheet.create({
  progressHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  track: { height: 8, backgroundColor: stitchColors.high, borderRadius: 6, overflow: "hidden" },
  progress: { height: 8, backgroundColor: stitchColors.primary, borderRadius: 6 },
  filterRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  itemCard: { borderRadius: 26, gap: 10 },
  itemDone: { backgroundColor: "#f3fbf8" },
  itemHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 },
  itemTitleDone: { textDecorationLine: "line-through", color: stitchColors.muted },
  pendingBadge: { color: stitchColors.amber, backgroundColor: stitchColors.amberSurface, borderRadius: 14, paddingHorizontal: 10, paddingVertical: 5, fontSize: 12, fontWeight: "800" },
});
