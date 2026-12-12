import { useState } from "react";
import { Text, TextInput, View } from "react-native";

import { useTestSession } from "@/features/account/TestSessionProvider";
import { PreviewButton, previewStyles as styles } from "@/features/stitch-preview/PreviewLayout";
import { useTripData } from "./useTripData";

type Comment = { id: string; body: string; displayName: string; createdAt: string; editable: boolean };
type Feedback = { yes: number; no: number; myVote: 1 | -1 | null; comments: Comment[] };
type ItemProps = { tripId: string; itemId: string; canWrite: boolean };

export function ItemFeedback(props: ItemProps) {
  const [open, setOpen] = useState(false);
  return <>
    <PreviewButton label={open ? "Đóng góp ý" : "Góp ý cho điểm này"} secondary onPress={() => setOpen(!open)} />
    {open && <FeedbackContent {...props} />}
  </>;
}

function FeedbackContent({ tripId, itemId, canWrite }: ItemProps) {
  const { tripRequest } = useTestSession();
  const path = `/itinerary/${encodeURIComponent(itemId)}`;
  const feedback = useTripData<Feedback>(tripId, `${path}/feedback`);
  const uri = `/trips/${encodeURIComponent(tripId)}${path}`;
  const [draft, setDraft] = useState("");
  const [editing, setEditing] = useState<string>();
  const [confirmDelete, setConfirmDelete] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  async function change(suffix: string, method: string, payload?: unknown) {
    if (busy || !canWrite) return false;
    setBusy(true);
    setError(undefined);
    try {
      await tripRequest(`${uri}${suffix}`, method, payload);
      await feedback.reload();
      return true;
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Chưa cập nhật được góp ý.");
      return false;
    } finally { setBusy(false); }
  }

  async function saveComment() {
    const body = draft.trim();
    if (!body || Array.from(body).length > 1000) {
      setError("Nhập bình luận từ 1 đến 1000 ký tự.");
      return;
    }
    if (await change(editing ? `/comments/${editing}` : "/comments", editing ? "PATCH" : "POST", { body })) {
      setEditing(undefined);
      setDraft("");
    }
  }

  return <View style={styles.card}>
    {feedback.loading && <Text style={styles.text}>Đang tải góp ý…</Text>}
    {feedback.error && <>
      <Text accessibilityRole="alert" style={styles.error}>{feedback.error}</Text>
      <PreviewButton label="Thử tải lại góp ý" secondary onPress={() => void feedback.reload()} />
    </>}
    {feedback.data && <>
      <Text style={styles.text}>Đồng ý {feedback.data.yes} · Không thích {feedback.data.no}</Text>
      {canWrite && <View style={styles.row}>
        <PreviewButton label="Đồng ý" secondary={feedback.data.myVote !== 1} disabled={busy} onPress={() => void change("/vote", "PUT", { value: 1 })} />
        <PreviewButton label="Không thích" secondary={feedback.data.myVote !== -1} disabled={busy} onPress={() => void change("/vote", "PUT", { value: -1 })} />
        {feedback.data.myVote !== null && <PreviewButton label="Bỏ phiếu đã chọn" secondary disabled={busy} onPress={() => void change("/vote", "PUT", { value: null })} />}
      </View>}
      {feedback.data.comments.length === 0 && <Text style={styles.detail}>Chưa có bình luận.</Text>}
      {feedback.data.comments.map((comment) => <View key={comment.id} style={styles.card}>
        <Text style={styles.label}>{comment.displayName}</Text>
        <Text style={styles.text}>{comment.body}</Text>
        {canWrite && comment.editable && <View style={styles.row}>
          <PreviewButton label="Sửa bình luận" secondary disabled={busy} onPress={() => { setEditing(comment.id); setDraft(comment.body); setConfirmDelete(undefined); }} />
          {confirmDelete === comment.id ? <>
            <PreviewButton label="Xác nhận xóa" disabled={busy} onPress={() => void change(`/comments/${comment.id}`, "DELETE").then((deleted) => {
              if (!deleted) return;
              setConfirmDelete(undefined);
              if (editing === comment.id) { setEditing(undefined); setDraft(""); }
            })} />
            <PreviewButton label="Giữ bình luận" secondary disabled={busy} onPress={() => setConfirmDelete(undefined)} />
          </> : <PreviewButton label="Xóa bình luận" secondary disabled={busy} onPress={() => setConfirmDelete(comment.id)} />}
        </View>}
      </View>)}
      {canWrite && <>
        <TextInput accessibilityLabel="Nội dung bình luận" placeholder="Nội dung bình luận" multiline value={draft} onChangeText={setDraft} editable={!busy} style={styles.input} />
        <PreviewButton label={editing ? "Lưu bình luận" : "Gửi bình luận"} disabled={busy} onPress={() => void saveComment()} />
        {editing && <PreviewButton label="Hủy sửa bình luận" secondary disabled={busy} onPress={() => { setEditing(undefined); setDraft(""); }} />}
      </>}
    </>}
    {error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
  </View>;
}
