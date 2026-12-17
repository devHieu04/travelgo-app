import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";
import { AccountField } from "@/features/account/AccountField";
import { useSession } from "@/features/account/SessionProvider";
import {
  PreviewButton as Button,
  PreviewLayout,
  previewStyles as s,
} from "@/features/stitch-preview/PreviewLayout";
import { useTripData } from "@/features/trips/useTripData";
import type { TripDetail } from "@/features/trips/tripTypes";
import { TripPageState } from "@/features/trips/TripPageState";
type Poll = {
  id: string;
  title: string;
  author: string;
  choices: string[];
  counts: number[];
  mine: number | null;
  deadline: string | null;
  expired: boolean;
  decision: number | null;
};
export default function Polls() {
  const { tripId } = useLocalSearchParams<{ tripId: string }>();
  const { authenticated, tripRequest } = useSession();
  const trip = useTripData<TripDetail>(tripId);
  const polls = useTripData<Poll[]>(tripId, "/polls");
  const [title, setTitle] = useState(""),
    [choices, setChoices] = useState(""),
    [hours, setHours] = useState("24"),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [poll, setPoll] = useState(false),
    [confirm, setConfirm] = useState("");
  const editable = trip.data?.status === "planning";
  const canCreate = trip.data?.membershipRole !== "member";
  const owner = trip.data?.membershipRole === "owner";
  async function post(body: Record<string, unknown>) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await tripRequest("/trips/" + tripId + "/collaboration", "POST", body);
      setConfirm("");
      if (body.title) {
        setTitle("");
        setChoices("");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không lưu được.");
    } finally {
      await polls.reload();
      setBusy(false);
    }
  }
  return (
    <PreviewLayout
      title="Bình chọn nhóm"
      subtitle={trip.data?.title ?? "Đề xuất địa điểm"}
      backHref={{ pathname: "/trip", params: { tripId } }}
      backLabel="Lịch trình"
    >
      <TripPageState
        screen="trip"
        tripId={tripId}
        authenticated={authenticated}
        loading={trip.loading || polls.loading}
        error={trip.error ?? polls.error}
        reload={() => void Promise.all([polls.reload(), trip.reload()])}
      />
      {editable && (
        <View style={s.card}>
          {canCreate && (
            <Button
              label={poll ? "Đổi sang đề xuất" : "Tạo bình chọn"}
              secondary
              onPress={() => setPoll(!poll)}
            />
          )}
          <AccountField
            label={poll ? "Câu hỏi" : "Đề xuất địa điểm hoặc hoạt động"}
            value={title}
            onChangeText={setTitle}
            maxLength={150}
          />
          {poll && (
            <>
              <AccountField
                label="Mỗi lựa chọn một dòng"
                multiline
                placeholder={"Bãi Mỹ Khê\nBán đảo Sơn Trà"}
                value={choices}
                onChangeText={setChoices}
              />
              <AccountField
                label="Đóng sau (giờ)"
                value={hours}
                keyboardType="number-pad"
                onChangeText={setHours}
              />
            </>
          )}
          <Button
            label={poll ? "Mở bình chọn" : "Gửi đề xuất"}
            disabled={busy || !title.trim()}
            onPress={() =>
              void post(
                poll
                  ? {
                      action: "poll",
                      title,
                      choices: choices.split("\n").filter((v) => v.trim()),
                      hours: Number(hours),
                    }
                  : { action: "suggest", title },
              )
            }
          />
        </View>
      )}
      {!!error && (
        <Text accessibilityRole="alert" style={s.error}>
          {error}
        </Text>
      )}
      <Button
        label="Cập nhật kết quả"
        secondary
        onPress={() => void polls.reload()}
      />
      {polls.data?.length === 0 && (
        <Text style={s.detail}>Chưa có đề xuất hay bình chọn nào.</Text>
      )}
      {polls.data?.map((p) => (
        <View key={p.id} style={s.card}>
          <Text style={s.label}>{p.title}</Text>
          <Text style={s.detail}>
            {p.author} ·{" "}
            {p.deadline
              ? p.expired
                ? "Hết hạn"
                : "Đến " + new Date(p.deadline).toLocaleString("vi-VN")
              : "Đề xuất"}
          </Text>
          {!p.deadline && editable && canCreate && (
            <Button
              secondary
              label="Thêm vào phương án"
              onPress={() => {
                setPoll(true);
                setChoices((prev) =>
                  [prev, p.title].filter(Boolean).join("\n"),
                );
              }}
            />
          )}
          {p.decision !== null && (
            <Text style={s.success}>Đã chốt · {p.choices[p.decision]}</Text>
          )}
          {p.choices.map((label, index) => (
            <View key={index}>
              <Button
                label={
                  label +
                  " · " +
                  p.counts[index] +
                  " phiếu" +
                  (p.mine === index ? " · Bạn chọn" : "")
                }
                selected={p.mine === index}
                secondary={p.mine !== index}
                disabled={!editable || busy || p.expired || p.decision !== null}
                onPress={() =>
                  void post({ action: "vote", pollId: p.id, index })
                }
              />
              {owner && editable && p.decision === null && (
                <Button
                  secondary
                  label={
                    confirm === p.id + index
                      ? "Xác nhận chốt " + label
                      : "Chốt phương án này"
                  }
                  disabled={busy}
                  onPress={() =>
                    confirm === p.id + index
                      ? void post({ action: "decide", pollId: p.id, index })
                      : setConfirm(p.id + index)
                  }
                />
              )}
            </View>
          ))}
        </View>
      ))}
    </PreviewLayout>
  );
}
