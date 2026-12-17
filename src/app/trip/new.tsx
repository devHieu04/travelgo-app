import { newId } from "@/lib/id";
import { Redirect, router } from "expo-router";
import { useState } from "react";
import { Text } from "react-native";

import { useSession } from "@/features/account/SessionProvider";
import { PreviewLayout, previewStyles as styles } from "@/features/stitch-preview/PreviewLayout";
import { TripForm, type TripFormValues } from "@/features/trips/TripForm";
import type { TripDetail } from "@/features/trips/tripTypes";

/** Tạo chuyến đi mới; người tạo là chủ chuyến. */
export default function NewTripScreen() {
  const { authenticated, ready, tripRequest } = useSession();
  const [requestId] = useState(newId);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  if (ready && !authenticated) return <Redirect href={{ pathname: "/account/sign-in", params: { authFrom: "home" } }} />;

  async function create(values: TripFormValues) {
    setBusy(true);
    setError(undefined);
    try {
      const trip = await tripRequest<TripDetail>("/trips", "POST", {
        requestId,
        title: values.title,
        daysCount: values.daysCount,
        ...(values.destinationId && { destinationId: values.destinationId }),
        ...(values.startDate && { startDate: values.startDate }),
        ...(values.budgetPerPerson !== null && { budgetPerPerson: values.budgetPerPerson }),
      });
      // Thay màn tạo bằng chuyến vừa tạo; có điểm đến thì gợi ý chọn lịch trình mẫu.
      router.replace({ pathname: "/trip", params: { tripId: trip.id, ...(trip.destinationId && { created: "1" }) } });
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Chưa tạo được chuyến đi.");
      setBusy(false);
    }
  }

  return <PreviewLayout title="Tạo chuyến đi" subtitle="Lên kế hoạch cùng cả nhóm" backHref="/trips" backLabel="Về danh sách chuyến">
    <TripForm submitLabel="Tạo chuyến đi" busy={busy} onSubmit={(values) => void create(values)} />
    {error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
  </PreviewLayout>;
}
