import { Link, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Text, View } from "react-native";

import { useTestSession } from "@/features/account/TestSessionProvider";
import { PreviewButton, previewStyles as styles } from "@/features/stitch-preview/PreviewLayout";
import type { TripSummary } from "./tripTypes";

export function TripList({ placeId }: { placeId?: string } = {}) {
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
    <Text accessibilityRole="header" style={styles.label}>Chuyến đi của bạn</Text>
    {!current && <Text style={styles.text}>Đang tải chuyến đi…</Text>}
    {current?.error && <>
      <Text accessibilityRole="alert" style={styles.error}>{current.error}</Text>
      <PreviewButton label="Thử tải chuyến đi" secondary onPress={() => void load(() => true)} />
    </>}
    {current?.trips?.length === 0 && <Text style={styles.text}>Bạn chưa tham gia chuyến đi nào.</Text>}
    {current?.trips?.filter((trip) => !placeId || (trip.membershipRole === "owner" && trip.status === "planning")).map((trip) => <Link key={trip.id} href={{ pathname: "/trip", params: { tripId: trip.id, ...(placeId ? { placeId } : {}) } }} style={styles.link}>{trip.title}</Link>)}
    {!!placeId && current?.trips?.length && !current.trips.some((trip) => trip.membershipRole === "owner" && trip.status === "planning") ? <Text style={styles.text}>Chưa có chuyến bạn được phép thêm địa điểm.</Text> : null}
  </View>;
}
