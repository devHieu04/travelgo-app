import { useLocalSearchParams, useRouter, type Href } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";

import { ApiError } from "@/lib/api";
import { useSession } from "@/features/account/SessionProvider";
import { PreviewButton, PreviewLayout, previewStyles as styles, stitchColors } from "@/features/stitch-preview/PreviewLayout";
import { InternalLink } from "@/features/stitch-preview/InternalLink";
import { expenseCategories, formatExpenseDate, parseExpenseDate } from "@/features/trips/expensePresentation";
import { TripPageState } from "@/features/trips/TripPageState";
import { formatVnd, type Expense, type TripDetail } from "@/features/trips/tripTypes";
import { useTripData } from "@/features/trips/useTripData";
import { parseVnd } from "@/lib/money";

function expenseId() {
  return globalThis.crypto?.randomUUID?.() ?? "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (token) => {
    const digit = Math.floor(Math.random() * 16);
    return (token === "x" ? digit : (digit & 3) | 8).toString(16);
  });
}

/** Nhận "500.000", "500000", "500k", "1,5tr". */
function amountOf(text: string): number | null {
  return parseVnd(text);
}

function ExpenseForm({ trip, existing, cancelHref, itineraryItemId }: { trip: TripDetail; existing?: Expense; cancelHref: Href; itineraryItemId?: string }) {
  const router = useRouter();
  const { tripRequest } = useSession();
  const [id] = useState(expenseId);
  const [title, setTitle] = useState(existing?.title ?? "");
  const [amountText, setAmount] = useState(existing ? existing.amount.toLocaleString("vi-VN") : "");
  const [note, setNote] = useState(existing?.note ?? "");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const owner = trip.membershipRole === "owner";
  const me = trip.currentMemberId;
  // Thành viên thường chỉ ghi khoản mình trả (server cũng kiểm tra).
  const payers = owner ? trip.members : trip.members.filter(({ id }) => id === me);
  const [initialTimestamp] = useState(() => existing?.spentAt ?? new Date().toISOString());
  const originalDate = formatExpenseDate(initialTimestamp);
  const [date, setDate] = useState(originalDate);
  const [dateError, setDateError] = useState(false);
  const [payer, setPayer] = useState(existing?.paidByMemberId ?? me ?? "");
  const [selected, setSelected] = useState<string[]>(existing?.shares.map(({ memberId }) => memberId) ?? trip.members.map(({ id }) => id));
  const [method, setMethod] = useState<Expense["splitMethod"]>(existing?.splitMethod ?? "equal");
  const [category, setCategory] = useState(existing?.category ?? "other");
  const [exact, setExact] = useState<Record<string, string>>(Object.fromEntries(existing?.shares.map(({ memberId, amount }) => [memberId, amount.toLocaleString("vi-VN")]) ?? []));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>();
  const amount = amountOf(amountText);
  const shares = [...selected].sort().map((memberId, index) => ({ memberId, amount: method === "exact" ? amountOf(exact[memberId] ?? "") : amount === null ? null : Math.floor(amount / selected.length) + (index < amount % selected.length ? 1 : 0) }));
  const total = shares.reduce((sum, share) => sum + BigInt(share.amount ?? 0), 0n);
  const balanced = amount !== null && amount > 0 && shares.length > 0 && shares.every((share) => share.amount !== null) && total === BigInt(amount);
  const backHref = { pathname: "/trip/budget" as const, params: { tripId: trip.id } };

  async function remove() {
    if (!existing) return;
    setSaving(true);
    setError(undefined);
    try {
      await tripRequest(`/trips/${trip.id}/expenses/${existing.id}`, "DELETE");
      router.replace(backHref);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Chưa xoá được khoản chi.");
      setSaving(false);
    }
  }

  async function save() {
    if (saving || !balanced || amount === null) return;
    const parsedDate = parseExpenseDate(date);
    if (!parsedDate) { setDateError(true); return; }
    const spentAt = date.trim() === originalDate ? (existing ? undefined : initialTimestamp) : parsedDate;
    if (!title.trim() || Array.from(title.trim()).length > 200 || !payer) {
      setError("Nhập tên khoản chi và chọn người trả.");
      return;
    }
    setSaving(true);
    setError(undefined);
    const recordId = existing?.id ?? id;
    const endpoint = `/trips/${trip.id}/expenses`;
    try {
      if (trip.id === "demo") {
        router.replace({ ...backHref, params: { ...backHref.params, saved: "demo-expense-1" } });
        return;
      }
      await tripRequest(existing ? `${endpoint}/${existing.id}` : endpoint, existing ? "PATCH" : "POST", {
        ...(existing ? {} : { id }), title: title.trim(), amount, paidByMemberId: payer, category, splitMethod: method, memberIds: selected,
        ...(method === "exact" ? { shares } : {}), note: note.trim() || null, ...(spentAt && { spentAt }),
        ...(existing ? { itineraryItemId: existing.itineraryItemId ?? null } : itineraryItemId ? { itineraryItemId } : {}),
      });
      router.replace({ ...backHref, params: { ...backHref.params, saved: recordId } });
    } catch (failure) {
      if (failure instanceof ApiError && failure.status === undefined) {
        const latest = await tripRequest<Expense[]>(endpoint).catch(() => undefined);
        const confirmed = latest?.find((expense) => expense.id === recordId && expense.amount === amount && expense.title === title.trim() && expense.paidByMemberId === payer && expense.category === category && expense.splitMethod === method &&
          (!spentAt || Date.parse(expense.spentAt) === Date.parse(spentAt)) &&
          expense.shares.length === shares.length && shares.every((share) => expense.shares.some((row) => row.memberId === share.memberId && row.amount === share.amount)));
        if (confirmed) { router.replace({ ...backHref, params: { ...backHref.params, saved: recordId } }); return; }
      }
      setError(failure instanceof Error ? failure.message : "Chưa lưu được khoản chi.");
    } finally { setSaving(false); }
  }

  return <View style={styles.card}>
    <Text style={styles.label}>Tên khoản chi</Text>
    <TextInput accessibilityLabel="Tên khoản chi" value={title} onChangeText={setTitle} editable={!saving} style={styles.input} />
    <Text style={styles.label}>Tổng số tiền chi (VND) *</Text>
    <TextInput accessibilityLabel="Số tiền VND" placeholder="500.000 hoặc 500k" placeholderTextColor="#55646b" keyboardType="numbers-and-punctuation" value={amountText} onChangeText={setAmount}
      onBlur={() => { if (amount !== null) setAmount(amount.toLocaleString("vi-VN")); }} editable={!saving} style={styles.input} />
    {amountText.trim() !== "" && amount === null && <Text accessibilityRole="alert" style={styles.error}>Nhập số tiền, ví dụ 500.000 hoặc 500k.</Text>}
    <View style={local.dateField}>
      <Text style={styles.label}>Ngày ghi nhận</Text>
      <TextInput accessibilityLabel="Ngày chi" value={date} placeholder="DD/MM/YYYY" maxLength={10} autoCorrect={false} editable={!saving} style={styles.input} onChangeText={(value) => { setDate(value); setDateError(false); }} />
      {dateError && <Text accessibilityRole="alert" style={styles.error}>Nhập ngày chi hợp lệ theo định dạng DD/MM/YYYY.</Text>}
    </View>
    <Text style={styles.label}>Người trả</Text>
    <View style={styles.row}>{payers.map((member) => <PreviewButton key={member.id} label={`Người trả: ${member.displayName}${member.id === me ? " (bạn)" : ""}`} selected={payer === member.id} secondary={payer !== member.id} disabled={saving} onPress={() => setPayer(member.id)} />)}</View>
    {!owner && <Text style={styles.detail}>Bạn ghi các khoản mình đã trả. Khoản người khác trả do người đó hoặc chủ chuyến ghi.</Text>}
    <Text style={styles.label}>Danh mục</Text>
    <View style={styles.row}>{Object.entries(expenseCategories).map(([key, { label }]) => <PreviewButton key={key} label={label} selected={category === key} secondary={category !== key} disabled={saving} onPress={() => setCategory(key)} />)}</View>
    <Text style={styles.label}>Chia cho</Text>
    <View style={styles.row}>{trip.members.map((member) => <PreviewButton key={member.id} label={`Phần của ${member.displayName}`} selected={selected.includes(member.id)} secondary={!selected.includes(member.id)} disabled={saving} onPress={() => setSelected((ids) => ids.includes(member.id) ? ids.filter((value) => value !== member.id) : [...ids, member.id])} />)}</View>
    <View style={styles.row}>
      <PreviewButton label="Chia đều" selected={method === "equal"} secondary={method !== "equal"} disabled={saving} onPress={() => setMethod("equal")} />
      <PreviewButton label="Nhập từng phần" selected={method === "exact"} secondary={method !== "exact"} disabled={saving} onPress={() => setMethod("exact")} />
    </View>
    {shares.map(({ memberId, amount }) => {
      const name = trip.members.find(({ id }) => id === memberId)?.displayName ?? "Thành viên";
      return <View key={memberId} style={styles.field}>
        <Text style={styles.label}>{name}</Text>
        {method === "exact" ? <TextInput accessibilityLabel={`Số tiền của ${name}`} value={exact[memberId] ?? ""} onChangeText={(value) => setExact((current) => ({ ...current, [memberId]: value }))} keyboardType="number-pad" editable={!saving} style={styles.input} /> : <Text style={styles.text}>{amount === null ? "Chưa có số tiền" : formatVnd(amount)}</Text>}
      </View>;
    })}
    {amount !== null && selected.length > 0 && <View style={balanced ? styles.successBanner : styles.errorBanner}>
      <Text accessibilityRole="alert" style={balanced ? styles.success : styles.error}>{balanced ? `✓ Tổng tiền chia đã khớp 100% (${formatVnd(amount)})` : `Tổng phần chia chưa khớp. Đã nhập ${total.toLocaleString("vi-VN")} đ trên ${formatVnd(amount)}.`}</Text>
    </View>}
    <Text style={styles.label}>Ghi chú</Text>
    <TextInput accessibilityLabel="Ghi chú khoản chi" placeholder="Không bắt buộc" placeholderTextColor="#55646b" value={note} onChangeText={setNote} maxLength={1000} multiline editable={!saving} style={[styles.input, local.note]} />
    {error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
    {existing && (owner || existing.createdByMemberId === me) && (confirmDelete ? <View style={styles.errorBanner}>
      <Text style={styles.text}>Xoá khoản “{existing.title}”? Số dư của cả nhóm sẽ tính lại.</Text>
      <PreviewButton label="Xoá khoản chi" disabled={saving} onPress={() => void remove()} />
      <PreviewButton label="Không xoá" secondary onPress={() => setConfirmDelete(false)} />
    </View> : <Text accessibilityRole="button" style={[styles.link, local.danger]} onPress={() => setConfirmDelete(true)}>Xoá khoản chi này</Text>)}
    <View style={local.actions}>
      <InternalLink href={cancelHref} style={local.cancel}>Hủy</InternalLink>
      <View style={local.primary}><PreviewButton label={saving ? "Đang lưu…" : "Lưu khoản chi"} disabled={saving || !balanced} onPress={() => void save()} /></View>
    </View>
  </View>;
}

export default function ExpenseScreen() {
  const { tripId, expenseId: existingId, from, itemId, estimateFrom } = useLocalSearchParams<{ tripId?: string; expenseId?: string; from?: string; itemId?: string; estimateFrom?: string }>();
  const { authenticated } = useSession();
  const trip = useTripData<TripDetail>(tripId);
  const expenses = useTripData<Expense[]>(existingId ? tripId : undefined, "/expenses");
  const existing = expenses.data?.find(({ id }) => id === existingId);
  const back: Href = !tripId ? "/trip" : from === "estimate"
    ? { pathname: "/trip/estimate", params: { tripId, ...(itemId && { itemId }), ...(estimateFrom === "budget" && { from: "budget" }) } }
    : { pathname: "/trip/budget", params: { tripId } };

  return <PreviewLayout title={existingId ? "Sửa khoản chi" : "Thêm khoản chi mới"} subtitle={trip.data?.title ?? "Thông tin khoản chi"} backHref={back} backLabel="Quay lại" dismissBack presentation="sheet">
    <TripPageState screen="expense" tripId={tripId} authenticated={authenticated} expenseId={existingId} itemId={from === "estimate" ? itemId : undefined} from={from === "estimate" ? "estimate" : undefined} estimateFrom={estimateFrom === "budget" ? "budget" : undefined} loading={trip.loading || expenses.loading} error={trip.error ?? expenses.error} reload={() => void Promise.all([trip.reload(), expenses.reload()])} />
    {trip.data?.status === "cancelled" && <Text style={styles.text}>Chuyến đã hủy. Bạn có thể xem sổ chi.</Text>}
    {expenses.data && !existing && <Text style={styles.error}>Không tìm thấy khoản chi.</Text>}
    {trip.data && trip.data.status !== "cancelled" && (!existingId || existing) && <ExpenseForm key={`${trip.data.id}:${existingId ?? "new"}`} trip={trip.data} existing={existing} cancelHref={back} itineraryItemId={from === "estimate" ? itemId : undefined} />}
  </PreviewLayout>;
}

const local = StyleSheet.create({
  dateField: { backgroundColor: stitchColors.low, borderRadius: 18, padding: 12, gap: 6 },
  actions: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 },
  cancel: { textAlign: "center", minHeight: 44, paddingHorizontal: 18, paddingVertical: 12, backgroundColor: stitchColors.high, borderRadius: 22, overflow: "hidden", color: stitchColors.primaryDark, fontWeight: "700" },
  primary: { flexGrow: 1, flexBasis: 144 },
  note: { minHeight: 80, textAlignVertical: "top" },
  danger: { color: stitchColors.error },
});
