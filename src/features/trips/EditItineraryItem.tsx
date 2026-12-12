import { useRef, useState } from "react";
import { Text, TextInput, View } from "react-native";

import { useSession } from "@/features/account/SessionProvider";
import { PreviewButton, previewStyles as styles } from "@/features/stitch-preview/PreviewLayout";
import type { ItineraryItem } from "./tripTypes";

type Props = {
  tripId: string;
  item: ItineraryItem;
  daysCount: number;
  onSaved: (day: number) => Promise<void>;
  onCancel: () => void;
};

export function EditItineraryItem({ tripId, item, daysCount, onSaved, onCancel }: Props) {
  const { tripRequest } = useSession();
  const [title, setTitle] = useState(item.title);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [day, setDay] = useState(String(item.dayIndex));
  const [position, setPosition] = useState(String(item.position + 1));
  const [start, setStart] = useState(item.startTime?.slice(0, 5) ?? "");
  const [duration, setDuration] = useState(item.durationMinutes?.toString() ?? "");
  const [note, setNote] = useState(item.note ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const pending = useRef(false);

  async function save() {
    if (pending.current) return;
    const dayIndex = Number(day);
    const order = position ? Number(position) : undefined;
    const startTime = start.trim() || null;
    const durationMinutes = duration.trim() ? Number(duration) : null;
    if (!/^\d+$/.test(day) || dayIndex < 1 || dayIndex > daysCount || (order !== undefined && (!/^\d+$/.test(position) || !Number.isSafeInteger(order) || order < 1))) {
      setError(`Nhập ngày từ 1 đến ${daysCount} và thứ tự từ 1.`);
      return;
    }
    if (startTime && !/^([01]\d|2[0-3]):[0-5]\d$/.test(startTime)) {
      setError("Nhập giờ bắt đầu theo dạng HH:MM hoặc để trống.");
      return;
    }
    if (durationMinutes !== null && (!/^\d+$/.test(duration.trim()) || durationMinutes < 1 || durationMinutes > 32767)) {
      setError("Nhập số phút từ 1 đến 32767 hoặc để trống.");
      return;
    }
    pending.current = true;
    setBusy(true);
    setError(undefined);
    try {
      await tripRequest(`/trips/${tripId}/itinerary/${item.id}`, "PATCH", {
        dayIndex, startTime, durationMinutes, note: note.trim() || null,
        ...(title.trim() && title.trim() !== item.title ? { title: title.trim() } : {}),
        ...(order !== undefined && (dayIndex !== item.dayIndex || order !== item.position + 1) ? { position: order - 1 } : {}),
      });
      await onSaved(dayIndex);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Chưa cập nhật được hoạt động.");
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  async function remove() {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setError(undefined);
    try {
      await tripRequest(`/trips/${tripId}/itinerary/${item.id}`, "DELETE");
      await onSaved(item.dayIndex);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Chưa xoá được hoạt động.");
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  return <View style={styles.card}>
    <Text style={styles.label}>Tên hoạt động</Text>
    <TextInput accessibilityLabel="Tên hoạt động" style={styles.input} value={title} onChangeText={setTitle} maxLength={200} editable={!busy} />
    <Text style={styles.label}>Ngày trong chuyến</Text>
    <TextInput accessibilityLabel="Ngày trong chuyến" style={styles.input} value={day} onChangeText={(value) => {
      setDay(value);
      setPosition(Number(value) === item.dayIndex ? String(item.position + 1) : "");
    }} keyboardType="number-pad" editable={!busy} />
    <Text style={styles.label}>Thứ tự trong ngày</Text>
    <TextInput accessibilityLabel="Thứ tự trong ngày" placeholder="Để trống để giữ mặc định" style={styles.input} value={position} onChangeText={setPosition} keyboardType="number-pad" editable={!busy} />
    <Text style={styles.label}>Giờ bắt đầu</Text>
    <TextInput accessibilityLabel="Giờ bắt đầu" placeholder="HH:MM" style={styles.input} value={start} onChangeText={setStart} editable={!busy} />
    <Text style={styles.label}>Thời lượng (phút)</Text>
    <TextInput accessibilityLabel="Thời lượng (phút)" style={styles.input} value={duration} onChangeText={setDuration} keyboardType="number-pad" editable={!busy} />
    <Text style={styles.label}>Ghi chú</Text>
    <TextInput accessibilityLabel="Ghi chú" style={styles.input} value={note} onChangeText={setNote} maxLength={1000} multiline editable={!busy} />
    {error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
    <View style={styles.row}>
      <PreviewButton label="Lưu hoạt động" disabled={busy} onPress={() => void save()} />
      <PreviewButton label="Hủy sửa" secondary disabled={busy} onPress={onCancel} />
    </View>
    {confirmDelete ? <View style={styles.errorBanner}>
      <Text style={styles.text}>Xoá “{item.title}” khỏi lịch trình? Bình chọn và góp ý của điểm này cũng bị xoá.</Text>
      <PreviewButton label="Xoá hoạt động" disabled={busy} onPress={() => void remove()} />
      <PreviewButton label="Không xoá" secondary onPress={() => setConfirmDelete(false)} />
    </View> : <Text accessibilityRole="button" style={[styles.link, { color: "#93000a" }]} onPress={() => setConfirmDelete(true)}>Xoá hoạt động này</Text>}
  </View>;
}
