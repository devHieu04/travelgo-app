import { useState } from "react";
import { Text, TextInput, View } from "react-native";

import { useSession } from "@/features/account/SessionProvider";
import { PreviewButton, previewStyles as styles } from "@/features/stitch-preview/PreviewLayout";
import { InternalLink } from "@/features/stitch-preview/InternalLink";
import type { ItineraryItem } from "./tripTypes";

/** Thêm hoạt động tự nhập vào cuối một ngày (không cần có trong danh mục). */
export function AddActivity({ tripId, dayIndex, onAdded }: { tripId: string; dayIndex: number; onAdded: () => Promise<void> }) {
  const { tripRequest } = useSession();
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  async function add() {
    const startTime = time.trim();
    if (!title.trim()) return;
    if (startTime && !/^([01]\d|2[0-3]):[0-5]\d$/.test(startTime)) {
      setError("Giờ bắt đầu có dạng HH:MM, ví dụ 07:30.");
      return;
    }
    setBusy(true);
    setError(undefined);
    try {
      const item = await tripRequest<ItineraryItem>(`/trips/${tripId}/itinerary`, "POST", { dayIndex, title: title.trim() });
      if (startTime) await tripRequest(`/trips/${tripId}/itinerary/${item.id}`, "PATCH", { startTime });
      setTitle("");
      setTime("");
      await onAdded();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Chưa thêm được hoạt động.");
    } finally {
      setBusy(false);
    }
  }

  return <View style={styles.card}>
    <Text accessibilityRole="header" style={styles.label}>Thêm hoạt động vào ngày {dayIndex}</Text>
    <TextInput accessibilityLabel="Tên hoạt động mới" placeholder="Ví dụ: Ăn sáng bánh mì Phượng" placeholderTextColor="#55646b" value={title} maxLength={200} onChangeText={setTitle} editable={!busy} style={styles.input} />
    <TextInput accessibilityLabel="Giờ bắt đầu (không bắt buộc)" placeholder="Giờ bắt đầu, ví dụ 07:30" placeholderTextColor="#55646b" value={time} maxLength={5} onChangeText={setTime} editable={!busy} style={styles.input} />
    {error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
    <PreviewButton label={busy ? "Đang thêm…" : "Thêm hoạt động"} disabled={busy || !title.trim()} onPress={() => void add()} />
    <InternalLink href="/places" style={styles.link}>Hoặc chọn từ danh mục địa điểm ›</InternalLink>
  </View>;
}
