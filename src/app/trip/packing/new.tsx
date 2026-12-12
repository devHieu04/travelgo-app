import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Text, TextInput, View } from "react-native";

import { useTestSession } from "@/features/account/TestSessionProvider";
import { PreviewButton, PreviewLayout, previewStyles as styles } from "@/features/stitch-preview/PreviewLayout";
import { InternalLink } from "@/features/stitch-preview/InternalLink";
import { TripPageState } from "@/features/trips/TripPageState";
import type { PackingItem, TripDetail } from "@/features/trips/tripTypes";
import { useTripData } from "@/features/trips/useTripData";

function PackingForm({ trip, item }: { trip: TripDetail; item?: PackingItem }) {
  const router = useRouter();
  const { tripRequest } = useTestSession();
  const [title, setTitle] = useState(item?.title ?? "");
  const [assignee, setAssignee] = useState<string | null>(item?.assigneeMemberId ?? null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const backHref = { pathname: "/trip/packing" as const, params: { tripId: trip.id } };

  async function save() {
    if (busy) return;
    if (!title.trim() || Array.from(title.trim()).length > 200) { setError("Tên đồ dùng phải có từ 1 đến 200 ký tự."); return; }
    setBusy(true);
    setError(undefined);
    try {
      if (trip.id === "demo") {
        router.replace(backHref);
        return;
      }
      const endpoint = `/trips/${trip.id}/packing-items`;
      await tripRequest(item ? `${endpoint}/${item.id}` : endpoint, item ? "PATCH" : "POST", { title: title.trim(), assigneeMemberId: assignee });
      router.replace(backHref);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Chưa lưu được đồ dùng.");
    } finally { setBusy(false); }
  }

  return <View style={styles.body}>
      <Text style={styles.label}>Tên món đồ / vật dụng *</Text>
      <TextInput accessibilityLabel="Tên đồ dùng" value={title} onChangeText={setTitle} editable={!busy} style={styles.input} />
      <Text style={styles.label}>Người mang / Chuẩn bị</Text>
      <View style={styles.row}>
        <PreviewButton label="Chưa phân công" secondary={assignee !== null} disabled={busy} onPress={() => setAssignee(null)} />
        {trip.members.map((member) => <PreviewButton key={member.id} label={member.displayName} secondary={assignee !== member.id} disabled={busy} onPress={() => setAssignee(member.id)} />)}
      </View>
      {error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
      <PreviewButton label={busy ? "Đang lưu…" : "Lưu đồ dùng"} disabled={busy} onPress={() => void save()} />
      <InternalLink href={backHref} style={styles.link}>Hủy</InternalLink>
    </View>;
}

export default function NewPackingScreen() {
  const { tripId, itemId } = useLocalSearchParams<{ tripId?: string; itemId?: string }>();
  const { authenticated } = useTestSession();
  const trip = useTripData<TripDetail>(tripId);
  const packing = useTripData<PackingItem[]>(itemId ? tripId : undefined, "/packing-items");
  const item = packing.data?.find(({ id }) => id === itemId);
  const editable = trip.data?.membershipRole === "owner" && trip.data.status !== "cancelled";
  const backHref = tripId ? { pathname: "/trip/packing" as const, params: { tripId } } : "/trip" as const;

  return <PreviewLayout title={itemId ? "Sửa đồ dùng" : "Thêm đồ dùng mới"} subtitle={trip.data?.title ?? "Hành lý chuyến đi"} backHref={backHref} backLabel="Quay lại" presentation="bottomSheet" tab="trip" tripId={tripId}>
    <TripPageState screen="packingNew" authenticated={authenticated} tripId={tripId} itemId={itemId} loading={trip.loading || packing.loading} error={trip.error ?? packing.error} reload={() => void Promise.all([trip.reload(), packing.reload()])} />
    {trip.data && !editable && <Text style={styles.error}>Bạn không được sửa hành lý cho chuyến này.</Text>}
    {packing.data && !item && <Text accessibilityRole="alert" style={styles.error}>Không tìm thấy đồ dùng.</Text>}
    {trip.data && editable && (!itemId || item) && <PackingForm key={`${trip.data.id}:${itemId ?? "new"}`} trip={trip.data} item={item} />}
  </PreviewLayout>;
}
