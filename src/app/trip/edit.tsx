import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";

import { useSession } from "@/features/account/SessionProvider";
import { PreviewButton, PreviewLayout, previewStyles as styles } from "@/features/stitch-preview/PreviewLayout";
import { TripForm, type TripFormValues } from "@/features/trips/TripForm";
import { TripPageState } from "@/features/trips/TripPageState";
import type { TripDetail } from "@/features/trips/tripTypes";
import { useTripData } from "@/features/trips/useTripData";

/** Chủ chuyến sửa thông tin, chốt, mở lại, huỷ hoặc khôi phục chuyến. */
export default function EditTripScreen() {
  const { tripId } = useLocalSearchParams<{ tripId?: string }>();
  const { authenticated, tripRequest } = useSession();
  const trip = useTripData<TripDetail>(tripId);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [confirmCancel, setConfirmCancel] = useState(false);
  const backHref = { pathname: "/trip" as const, params: { tripId: tripId ?? "" } };

  async function patch(body: Record<string, unknown>, leave = true) {
    if (!tripId) return;
    setBusy(true);
    setError(undefined);
    try {
      await tripRequest<TripDetail>(`/trips/${encodeURIComponent(tripId)}`, "PATCH", body);
      if (leave) {
        if (router.canGoBack()) router.back();
        else router.replace(backHref);
      } else await trip.reload();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Chưa lưu được chuyến đi.");
    } finally {
      setBusy(false);
    }
  }

  function save(values: TripFormValues) {
    void patch({ ...values });
  }

  const data = trip.data;
  const owner = data?.membershipRole === "owner";
  return <PreviewLayout title="Sửa chuyến đi" subtitle={data?.title ?? "Thông tin chuyến đi"} backHref={backHref} backLabel="Về chuyến đi">
    <TripPageState authenticated={authenticated} tripId={tripId} screen="trip" loading={trip.loading} error={trip.error} reload={() => void trip.reload()} />
    {data && !owner && <Text style={styles.text}>Chỉ chủ chuyến được sửa chuyến đi.</Text>}
    {data && owner && <>
      {data.status !== "cancelled" && <TripForm
        initial={{ title: data.title, destinationId: data.destinationId, startDate: data.startDate, daysCount: data.daysCount, budgetPerPerson: data.budgetPerPerson }}
        submitLabel="Lưu thay đổi"
        busy={busy}
        onSubmit={save}
      />}
      <View style={styles.card}>
        <Text accessibilityRole="header" style={styles.label}>Trạng thái chuyến</Text>
        {data.status === "planning" && <>
          <Text style={styles.detail}>Chốt lịch trình khi cả nhóm đã đồng ý. Sau khi chốt, lịch trình không sửa được nữa cho tới khi mở lại.</Text>
          <PreviewButton label="Chốt lịch trình" disabled={busy} onPress={() => void patch({ status: "finalized" }, false)} />
        </>}
        {data.status === "finalized" && <>
          <Text style={styles.success}>Lịch trình đã chốt.</Text>
          <PreviewButton label="Mở lại để sửa lịch trình" secondary disabled={busy} onPress={() => void patch({ status: "planning" }, false)} />
        </>}
        {data.status === "cancelled" ? <>
          <Text style={styles.text}>Chuyến đã huỷ và chỉ còn xem được.</Text>
          <PreviewButton label="Khôi phục chuyến" disabled={busy} onPress={() => void patch({ status: "planning" }, false)} />
        </> : !confirmCancel
          ? <PreviewButton label="Huỷ chuyến đi" secondary disabled={busy} onPress={() => setConfirmCancel(true)} />
          : <View style={styles.errorBanner}>
            <Text style={styles.text}>Huỷ chuyến? Mọi người vẫn xem được lịch trình và sổ chi nhưng không sửa được nữa.</Text>
            <PreviewButton label="Huỷ chuyến" disabled={busy} onPress={() => { setConfirmCancel(false); void patch({ status: "cancelled" }, false); }} />
            <PreviewButton label="Không huỷ" secondary onPress={() => setConfirmCancel(false)} />
          </View>}
      </View>
    </>}
    {error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
  </PreviewLayout>;
}
