import { Link, useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Text, TextInput, View } from "react-native";

import { useTestSession } from "@/features/account/TestSessionProvider";
import { PreviewButton, PreviewLayout, previewStyles as styles } from "@/features/stitch-preview/PreviewLayout";
import { TripPageState } from "@/features/trips/TripPageState";
import type { TripDetail } from "@/features/trips/tripTypes";
import { useTripData } from "@/features/trips/useTripData";

export default function NewPackingScreen() {
  const router = useRouter();
  const { tripId } = useLocalSearchParams<{ tripId?: string }>();
  const { authenticated, tripRequest } = useTestSession();
  const module = useTripData<TripDetail>(tripId);
  const [title, setTitle] = useState("");
  const [assignee, setAssignee] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const backHref = { pathname: "/trip/packing" as const, params: tripId ? { tripId } : {} };

  async function save() {
    if (!tripId || busy) return;
    if (!title.trim() || Array.from(title.trim()).length > 200) { setError("Tên đồ dùng phải có từ 1 đến 200 ký tự."); return; }
    setBusy(true);
    setError(undefined);
    try {
      await tripRequest(`/trips/${tripId}/packing-items`, "POST", { title: title.trim(), assigneeMemberId: assignee });
      router.replace(backHref);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Chưa thêm được đồ dùng.");
    } finally { setBusy(false); }
  }

  return <PreviewLayout title="Thêm đồ dùng" subtitle={module.data?.title ?? "Phân công theo chuyến đi"} backHref={backHref} backLabel="Về hành lý" notice="Hành lý">
    <TripPageState authenticated={authenticated} tripId={tripId} loading={module.loading} error={module.error} reload={() => void module.reload()} />
    {module.data && (module.data.membershipRole !== "owner" || module.data.status === "cancelled") && <Text style={styles.error}>Bạn không được thêm hành lý cho chuyến này.</Text>}
    {module.data?.membershipRole === "owner" && module.data.status !== "cancelled" && <View style={styles.card}>
      <Text style={styles.label}>Tên đồ dùng</Text>
      <TextInput accessibilityLabel="Tên đồ dùng" value={title} onChangeText={setTitle} editable={!busy} style={styles.input} />
      <Text style={styles.label}>Người mang</Text>
      <View style={styles.row}>
        <PreviewButton label="Chưa phân công" secondary={assignee !== null} disabled={busy} onPress={() => setAssignee(null)} />
        {module.data.members.map((member) => <PreviewButton key={member.id} label={member.displayName} secondary={assignee !== member.id} disabled={busy} onPress={() => setAssignee(member.id)} />)}
      </View>
      {error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
      <PreviewButton label={busy ? "Đang lưu…" : "Lưu đồ dùng"} disabled={busy} onPress={() => void save()} />
      <Link href={backHref} replace style={styles.link}>Hủy</Link>
    </View>}
  </PreviewLayout>;
}
