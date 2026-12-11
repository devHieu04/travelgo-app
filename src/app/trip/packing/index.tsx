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
  const [demoPackedIds, setDemoPackedIds] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const items = packing.data?.map((item) => ({ ...item, isPacked: item.id === "demo-pack-1" ? true : demoPackedIds.includes(item.id) || item.isPacked })).filter((item) => filter === "all" || item.isPacked === (filter === "packed"));
  const packed = packing.data?.filter((item) => item.isPacked || demoPackedIds.includes(item.id)).length ?? 0;
  const total = packing.data?.length ?? 0;
  const percent = total ? Math.round(packed * 100 / total) : 0;

  async function toggle(item: PackingItem) {
    if (!tripId || busy) return;
    setBusy(true);
    setError(undefined);
    try {
      if (tripId === "demo") {
        setDemoPackedIds((current) => item.isPacked ? current.filter((id) => id !== item.id) : [...new Set([...current, item.id])]);
        return;
      }
      await tripRequest(`/trips/${tripId}/packing-items/${item.id}`, "PATCH", { isPacked: !item.isPacked });
      await packing.reload();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Chưa cập nhật được hành lý.");
    } finally {
      setBusy(false);
    }
  }

  return <PreviewLayout title="Danh mục Hành lý" subtitle={trip?.title ?? "Khám phá Đà Nẵng 3N2Đ"} backHref={tripId ? { pathname: "/trip", params: { tripId } } : "/trip"} backLabel="Quay lại" tab="trip" tripId={tripId}>
    <TripPageState authenticated={authenticated} tripId={tripId} loading={packing.loading} error={packing.error} reload={() => void packing.reload()} />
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
    {trip?.membershipRole === "owner" && trip.status !== "cancelled" && tripId && <Link href={{ pathname: "/trip/packing/new", params: { tripId } }} style={styles.link}>+ Thêm đồ dùng mới vào hành lý</Link>}
    {packing.data && <View style={local.filterRow}>{filters.map(({ id, name }) => <PreviewButton key={id} label={name} secondary={filter !== id} onPress={() => setFilter(id)} />)}</View>}
    {items?.length === 0 && <Text style={styles.text}>Không có đồ dùng trong nhóm này.</Text>}
    {items?.map((item) => <View key={item.id} style={[styles.card, local.itemCard, item.isPacked && local.itemDone]}>
      <View style={local.itemHeader}><Text style={[styles.label, item.isPacked && local.itemTitleDone]}>{item.title}</Text><Text style={item.isPacked ? styles.badge : local.pendingBadge}>{item.isPacked ? "Đã xong" : "Cần chuẩn bị"}</Text></View>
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
  filterRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  itemCard: { borderRadius: 26, gap: 10 },
  itemDone: { backgroundColor: "#f3fbf8" },
  itemHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 },
  itemTitleDone: { textDecorationLine: "line-through", color: stitchColors.muted },
  pendingBadge: { color: stitchColors.amber, backgroundColor: stitchColors.amberSurface, borderRadius: 14, paddingHorizontal: 10, paddingVertical: 5, fontSize: 12, fontWeight: "800" },
});
