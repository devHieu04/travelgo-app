import { router, useFocusEffect, type Href } from "expo-router";
import { useCallback, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useTestSession } from "@/features/account/TestSessionProvider";
import { PreviewButton, previewStyles as styles, stitchColors } from "@/features/stitch-preview/PreviewLayout";
import { InternalLink } from "@/features/stitch-preview/InternalLink";
import type { TripSummary } from "./tripTypes";

const statuses: Record<TripSummary["status"], string> = { planning: "Đang lên kế hoạch", finalized: "Đã chốt", cancelled: "Đã hủy" };

export function TripList({ placeId, fromPlace, title = "Chuyến đi của bạn", showActions = false, fromHome = false }: { placeId?: string; fromPlace?: "catalogue" | "detail"; title?: string; showActions?: boolean; fromHome?: boolean } = {}) {
  const { tripRequest } = useTestSession();
  const [state, setState] = useState<{ source: typeof tripRequest; trips?: TripSummary[]; error?: string }>();
  const load = useCallback(async (isActive: () => boolean) => {
    try {
      const trips = await tripRequest<TripSummary[]>("/trips");
      if (isActive()) setState({ source: tripRequest, trips });
    } catch (failure) {
      if (isActive()) setState({ source: tripRequest, error: failure instanceof Error ? failure.message : "Chưa đọc được danh sách chuyến đi." });
    }
  }, [tripRequest]);

  useFocusEffect(useCallback(() => {
    let active = true;
    void load(() => active);
    return () => { active = false; };
  }, [load]));

  const current = state?.source === tripRequest ? state : undefined;
  return <View style={styles.card}>
    <Text accessibilityRole="header" style={local.heading}>{title}</Text>
    {!current && <Text style={styles.text}>Đang tải chuyến đi…</Text>}
    {current?.error && <>
      <Text accessibilityRole="alert" style={styles.error}>{current.error}</Text>
      <PreviewButton label="Thử tải chuyến đi" secondary onPress={() => void load(() => true)} />
    </>}
    {current?.trips?.length === 0 && <Text style={styles.text}>Bạn chưa tham gia chuyến đi nào.</Text>}
    {current?.trips?.filter((trip) => !placeId || (trip.membershipRole === "owner" && trip.status === "planning")).map((trip) => <View key={trip.id} style={showActions && local.tripPanel}>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={trip.title}
        onPress={() => router.replace({ pathname: "/trip", params: { tripId: trip.id, ...(fromHome && { tripFrom: "home" }), ...(placeId && { placeId }), ...(placeId && fromPlace && { fromPlace }) } } satisfies Href)}
        style={local.trip}
      >
        <View style={local.tripIcon}><Text aria-hidden style={local.icon}>⌖</Text></View>
        <View style={local.tripInfo}>
          <Text style={styles.label}>{trip.title}</Text>
          <Text style={styles.detail}>{trip.daysCount} ngày · {statuses[trip.status]}</Text>
          {showActions && <Text style={styles.detail}>{trip.startDate ? `Khởi hành ${trip.startDate.split("-").reverse().join("/")}` : "Chưa chốt ngày khởi hành"}</Text>}
        </View>
        <Text aria-hidden style={local.icon}>›</Text>
      </Pressable>
      {showActions && <View style={local.shortcuts}>
        <InternalLink href={{ pathname: "/trip/budget", params: { tripId: trip.id } }} accessibilityLabel={`Sổ chi · ${trip.title}`} style={local.shortcut}>Sổ chi <Text aria-hidden>›</Text></InternalLink>
        <InternalLink href={{ pathname: "/trip/packing", params: { tripId: trip.id } }} accessibilityLabel={`Hành lý · ${trip.title}`} style={local.shortcut}>Hành lý <Text aria-hidden>›</Text></InternalLink>
      </View>}
    </View>)}
    {!!placeId && current?.trips?.length && !current.trips.some((trip) => trip.membershipRole === "owner" && trip.status === "planning") ? <Text style={styles.text}>Chưa có chuyến bạn được phép thêm địa điểm.</Text> : null}
  </View>;
}

const local = StyleSheet.create({
  heading: { color: stitchColors.ink, fontSize: 20, fontWeight: "800" },
  trip: { flexDirection: "row", alignItems: "center", gap: 12, padding: 12, backgroundColor: stitchColors.low, borderRadius: 18 },
  tripIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: stitchColors.mint, alignItems: "center", justifyContent: "center" },
  tripInfo: { flex: 1, gap: 4 },
  icon: { color: stitchColors.primary, fontSize: 22, fontWeight: "700" },
  tripPanel: { overflow: "hidden", borderRadius: 18, borderWidth: 1, borderColor: stitchColors.outline },
  shortcuts: { flexDirection: "row", flexWrap: "wrap", gap: 12, paddingHorizontal: 14, paddingVertical: 2 },
  shortcut: { color: stitchColors.primaryDark, minHeight: 44, paddingVertical: 12, paddingRight: 8, fontSize: 14, fontWeight: "800" },
});
