import { useRouter } from "expo-router";
import { useState } from "react";
import { Text, TextInput, View } from "react-native";

import { useTestSession } from "@/features/account/TestSessionProvider";
import { PreviewButton, previewStyles as styles } from "@/features/stitch-preview/PreviewLayout";
import { formatVnd, type ItineraryItem, type TripDetail } from "./tripTypes";

type Template = {
  id: string;
  title: string;
  summary: string | null;
  daysCount: number;
  estCostPerPerson: number | null;
  items: ItineraryItem[];
};

export function TripSources({ trip, empty, onApplied }: { trip: TripDetail; empty: boolean; onApplied: () => Promise<void> }) {
  const { tripRequest } = useTestSession();
  const router = useRouter();
  const [templates, setTemplates] = useState<Template[]>();
  const [showTemplates, setShowTemplates] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<string>();
  const [showCopy, setShowCopy] = useState(false);
  const [title, setTitle] = useState(() => `${Array.from(trip.title).slice(0, 190).join("")} (bản sao)`);
  const [startDate, setStartDate] = useState("");
  const [daysCount, setDaysCount] = useState(String(trip.daysCount));
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string>();
  const [error, setError] = useState<string>();
  const owner = trip.membershipRole === "owner";
  const selected = templates?.find(({ id }) => id === selectedTemplate);

  async function execute(operation: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setError(undefined);
    setNotice(undefined);
    try {
      await operation();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Chưa thực hiện được thao tác lịch trình.");
    } finally { setBusy(false); }
  }

  function loadTemplates() {
    setShowTemplates(true);
    setTemplates(undefined);
    setSelectedTemplate(undefined);
    void execute(async () => setTemplates(await tripRequest<Template[]>(`/trips/${trip.id}/itinerary-templates`)));
  }

  function createCopy() {
    const days = Number(daysCount);
    const name = title.trim();
    if (!name || Array.from(name).length > 200 || !/^\d{1,2}$/.test(daysCount) || days < 1 || days > 30) {
      setError("Nhập tên chuyến và số ngày từ 1 đến 30.");
      return;
    }
    if (startDate.trim() && !/^\d{4}-\d{2}-\d{2}$/.test(startDate.trim())) {
      setError("Nhập ngày khởi hành theo dạng YYYY-MM-DD hoặc để trống.");
      return;
    }
    void execute(async () => {
      const copy = await tripRequest<{ id: string }>(`/trips/${trip.id}/copy`, "POST", {
        title: name, daysCount: days, ...(startDate.trim() ? { startDate: startDate.trim() } : {}),
      });
      router.replace({ pathname: "/trip", params: { tripId: copy.id } });
    });
  }

  return <View style={styles.card}>
    <Text accessibilityRole="header" style={styles.label}>Nguồn lịch trình</Text>
    <View style={styles.row}>
      <PreviewButton label={showTemplates ? "Đóng lịch trình mẫu" : "Xem lịch trình mẫu"} secondary disabled={busy} onPress={() => {
        if (showTemplates) { setShowTemplates(false); setError(undefined); }
        else { setShowCopy(false); loadTemplates(); }
      }} />
      {owner && <PreviewButton label={showCopy ? "Hủy sao chép" : "Sao chép chuyến đi"} secondary disabled={busy} onPress={() => {
        setShowCopy(!showCopy);
        setShowTemplates(false);
        setError(undefined);
      }} />}
    </View>
    {showTemplates && <>
      {!templates && !error && <Text style={styles.text}>Đang tải lịch trình mẫu…</Text>}
      {!templates && error && <PreviewButton label="Thử tải lại mẫu" secondary disabled={busy} onPress={loadTemplates} />}
      {templates?.length === 0 && <Text style={styles.text}>Chưa có mẫu công bố phù hợp với chuyến này.</Text>}
      {templates?.map((template) => <PreviewButton key={template.id} label={template.title} secondary={selectedTemplate !== template.id} disabled={busy} onPress={() => setSelectedTemplate(template.id)} />)}
      {selected && <View style={styles.card}>
        <Text accessibilityRole="header" style={styles.label}>{selected.title}</Text>
        {selected.summary && <Text style={styles.text}>{selected.summary}</Text>}
        <Text style={styles.detail}>{selected.daysCount} ngày{selected.estCostPerPerson !== null ? ` · Dự trù mỗi người ${formatVnd(selected.estCostPerPerson)}` : ""}</Text>
        {selected.items.map((item) => <View key={item.id} style={styles.field}>
          <Text style={styles.text}>Ngày {item.dayIndex} · {item.title}</Text>
          {(item.startTime || item.durationMinutes !== null || item.estCostPerPerson !== null) && <Text style={styles.detail}>{[item.startTime?.slice(0, 5), item.durationMinutes !== null ? `${item.durationMinutes} phút` : null, item.estCostPerPerson !== null ? `${formatVnd(item.estCostPerPerson)}/người` : null].filter(Boolean).join(" · ")}</Text>}
          {item.note && <Text style={styles.detail}>{item.note}</Text>}
        </View>)}
        {owner && trip.status === "planning" && empty && selected.items.length > 0 && <PreviewButton label="Áp dụng mẫu này" disabled={busy} onPress={() => void execute(async () => {
          await tripRequest(`/trips/${trip.id}/itinerary/from-template`, "POST", { templateId: selected.id });
          setNotice("Đã áp dụng lịch trình mẫu.");
          setShowTemplates(false);
          await onApplied();
        })} />}
      </View>}
    </>}
    {showCopy && owner && <View style={styles.card}>
      <Text style={styles.label}>Tên chuyến mới</Text>
      <TextInput accessibilityLabel="Tên chuyến mới" style={styles.input} value={title} onChangeText={setTitle} editable={!busy} />
      <Text style={styles.label}>Ngày khởi hành mới</Text>
      <TextInput accessibilityLabel="Ngày khởi hành mới" placeholder="YYYY-MM-DD" style={styles.input} value={startDate} onChangeText={setStartDate} editable={!busy} />
      <Text style={styles.label}>Số ngày chuyến mới</Text>
      <TextInput accessibilityLabel="Số ngày chuyến mới" style={styles.input} value={daysCount} onChangeText={setDaysCount} keyboardType="number-pad" editable={!busy} />
      <PreviewButton label="Tạo chuyến từ lịch trình này" disabled={busy} onPress={createCopy} />
    </View>}
    {notice && <Text accessibilityRole="alert" style={styles.success}>{notice}</Text>}
    {error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
  </View>;
}
