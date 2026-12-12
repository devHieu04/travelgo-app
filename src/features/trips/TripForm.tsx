import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { AccountField } from "@/features/account/AccountField";
import { listDestinations, type Destination } from "@/features/places/catalogueApi";
import { PreviewButton, previewStyles as styles, stitchColors } from "@/features/stitch-preview/PreviewLayout";
import { formatMoneyInput, formatVnDate, parseVnDate, parseVnd } from "@/lib/money";

export type TripFormValues = {
  title: string;
  destinationId: string | null;
  startDate: string | null;
  daysCount: number;
  budgetPerPerson: number | null;
};

type Errors = Partial<Record<"title" | "startDate" | "budget", string>>;

/** Form chung cho tạo chuyến và sửa chuyến (chủ chuyến). */
export function TripForm({ initial, submitLabel, busy, onSubmit }: {
  initial?: Partial<TripFormValues>;
  submitLabel: string;
  busy?: boolean;
  onSubmit: (values: TripFormValues) => void;
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [destinationId, setDestinationId] = useState<string | null>(initial?.destinationId ?? null);
  const [date, setDate] = useState(formatVnDate(initial?.startDate ?? null));
  const [days, setDays] = useState(initial?.daysCount ?? 3);
  const [budget, setBudget] = useState(formatMoneyInput(initial?.budgetPerPerson ?? null));
  const [destinations, setDestinations] = useState<Destination[]>();
  const [destinationError, setDestinationError] = useState<string>();
  const [errors, setErrors] = useState<Errors>({});

  useEffect(() => {
    let active = true;
    listDestinations()
      .then((list) => { if (active) setDestinations(list); })
      .catch((error: unknown) => { if (active) setDestinationError(error instanceof Error ? error.message : "Chưa tải được điểm đến."); });
    return () => { active = false; };
  }, []);

  function submit() {
    const next: Errors = {};
    if (!title.trim()) next.title = "Đặt tên cho chuyến đi.";
    const startDate = date.trim() ? parseVnDate(date) : null;
    if (date.trim() && !startDate) next.startDate = "Ngày đi có dạng ngày/tháng/năm, ví dụ 30/04/2027.";
    const budgetPerPerson = budget.trim() ? parseVnd(budget) : null;
    if (budget.trim() && budgetPerPerson === null) next.budget = "Nhập số tiền, ví dụ 3.000.000 hoặc 3tr.";
    setErrors(next);
    if (Object.keys(next).length) return;
    onSubmit({ title: title.trim(), destinationId, startDate, daysCount: days, budgetPerPerson });
  }

  return <View style={styles.card}>
    <AccountField label="Tên chuyến đi" placeholder="Đà Lạt 30/4 cùng hội bạn" value={title} error={errors.title} maxLength={200} onChangeText={setTitle} />
    <View style={styles.field}>
      <Text style={styles.label}>Điểm đến</Text>
      {destinationError && <Text style={styles.error}>{destinationError}</Text>}
      {!destinations && !destinationError && <Text style={styles.detail}>Đang tải điểm đến…</Text>}
      <View style={local.chips}>
        <Chip label="Chưa chọn" selected={destinationId === null} onPress={() => setDestinationId(null)} />
        {destinations?.map((d) => <Chip key={d.id} label={d.name} selected={destinationId === d.id} onPress={() => setDestinationId(d.id)} />)}
      </View>
      <Text style={styles.detail}>Chọn điểm đến để dùng được lịch trình mẫu.</Text>
    </View>
    <AccountField label="Ngày đi" hint="Có thể để trống" placeholder="30/04/2027" value={date} error={errors.startDate} maxLength={10} keyboardType="numbers-and-punctuation" onChangeText={setDate} />
    <View style={styles.field}>
      <Text style={styles.label}>Số ngày</Text>
      <View style={local.stepper}>
        <Pressable accessibilityRole="button" accessibilityLabel="Bớt một ngày" disabled={days <= 1} onPress={() => setDays((d) => Math.max(1, d - 1))} style={[local.step, days <= 1 && styles.disabled]}><Text style={local.stepText}>−</Text></Pressable>
        <Text accessibilityLiveRegion="polite" style={local.days}>{days} ngày</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Thêm một ngày" disabled={days >= 30} onPress={() => setDays((d) => Math.min(30, d + 1))} style={[local.step, days >= 30 && styles.disabled]}><Text style={local.stepText}>+</Text></Pressable>
      </View>
    </View>
    <AccountField label="Ngân sách mỗi người" hint="Có thể để trống" placeholder="3.000.000" value={budget} error={errors.budget} keyboardType="numbers-and-punctuation" onChangeText={setBudget} onBlur={() => { const v = parseVnd(budget); if (v !== null) setBudget(formatMoneyInput(v)); }} />
    <PreviewButton label={busy ? "Đang lưu…" : submitLabel} disabled={busy} onPress={submit} />
  </View>;
}

function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return <Pressable accessibilityRole="radio" accessibilityState={{ selected, checked: selected }} accessibilityLabel={label} onPress={onPress} style={[local.chip, selected && local.chipSelected]}>
    <Text style={[local.chipText, selected && local.chipTextSelected]}>{label}</Text>
  </Pressable>;
}

const local = StyleSheet.create({
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { minHeight: 40, paddingHorizontal: 14, justifyContent: "center", borderRadius: 20, backgroundColor: stitchColors.low },
  chipSelected: { backgroundColor: stitchColors.primary },
  chipText: { color: stitchColors.primaryDark, fontWeight: "700", fontSize: 14 },
  chipTextSelected: { color: stitchColors.card },
  stepper: { flexDirection: "row", alignItems: "center", gap: 16 },
  step: { width: 48, height: 48, borderRadius: 24, backgroundColor: stitchColors.high, alignItems: "center", justifyContent: "center" },
  stepText: { color: stitchColors.primaryDark, fontSize: 24, fontWeight: "800" },
  days: { minWidth: 80, textAlign: "center", color: stitchColors.ink, fontSize: 18, fontWeight: "800" },
});
