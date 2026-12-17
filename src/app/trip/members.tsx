import * as Clipboard from "expo-clipboard";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Share, StyleSheet, Text, TextInput, View } from "react-native";

import { useSession } from "@/features/account/SessionProvider";
import { PreviewButton, PreviewLayout, previewStyles as styles, stitchColors } from "@/features/stitch-preview/PreviewLayout";
import { inviteLinkFor } from "@/features/trips/inviteLink";
import { TripPageState } from "@/features/trips/TripPageState";
import type { ActiveInvite, TripDetail, TripInvite, TripMember } from "@/features/trips/tripTypes";
import { useTripData } from "@/features/trips/useTripData";

/**
 * Thành viên và lời mời (backlog #1, #2): thêm tên bạn chưa vào app, gửi link
 * chung hoặc link riêng, đổi tên, xoá, rời chuyến.
 */
export default function MembersScreen() {
  const { tripId } = useLocalSearchParams<{ tripId?: string }>();
  const { authenticated, tripRequest } = useSession();
  const trip = useTripData<TripDetail>(tripId);
  const owner = trip.data?.membershipRole === "owner";
  const invites = useTripData<ActiveInvite[]>(owner ? tripId : undefined, "/invites");
  const [newName, setNewName] = useState("");
  const [editing, setEditing] = useState<{ id: string; name: string }>();
  const [confirm, setConfirm] = useState<{ kind: "remove" | "leave"; member: TripMember }>();
  const [link, setLink] = useState<{ url: string; label: string; expiresAt: string }>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; error?: boolean }>();
  const data = trip.data;
  const editable = data && data.status !== "cancelled";
  const base = tripId ? `/trips/${encodeURIComponent(tripId)}` : "";

  async function act(operation: () => Promise<void>, success?: string) {
    if (busy) return;
    setBusy(true);
    setMessage(undefined);
    try {
      await operation();
      if (success) setMessage({ text: success });
      await Promise.all([trip.reload(), owner ? invites.reload() : Promise.resolve()]);
    } catch (failure) {
      setMessage({ text: failure instanceof Error ? failure.message : "Chưa thực hiện được thao tác.", error: true });
    } finally {
      setBusy(false);
    }
  }

  function issue(member?: TripMember) {
    void act(async () => {
      const invite = await tripRequest<TripInvite>(`${base}/invites`, "POST", member ? { targetMemberId: member.id } : {});
      setLink({ url: inviteLinkFor(invite.token), label: member ? `Link riêng cho ${member.displayName}` : "Link mời chung", expiresAt: invite.expiresAt });
    });
  }

  async function copy(url: string) {
    await Clipboard.setStringAsync(url);
    setMessage({ text: "Đã sao chép link mời." });
  }

  return <PreviewLayout title="Thành viên" subtitle={data?.title ?? "Thành viên chuyến đi"} backHref={{ pathname: "/trip", params: { tripId: tripId ?? "" } }} backLabel="Về chuyến đi">
    <TripPageState authenticated={authenticated} tripId={tripId} screen="trip" loading={trip.loading} error={trip.error} reload={() => void trip.reload()} />
    {message && <View style={message.error ? styles.errorBanner : styles.successBanner}>
      <Text accessibilityRole="alert" style={message.error ? styles.error : styles.success}>{message.text}</Text>
    </View>}
    {data && <View style={styles.card}>
      <Text accessibilityRole="header" style={styles.label}>{data.members.length} thành viên</Text>
      {data.members.map((member) => {
        const me = member.id === data.currentMemberId;
        return <View key={member.id} style={local.row}>
          <View style={local.avatar}><Text aria-hidden style={local.avatarText}>{member.displayName.trim().slice(0, 1).toUpperCase()}</Text></View>
          <View style={local.info}>
            {editing?.id === member.id ? <TextInput accessibilityLabel={`Tên mới cho ${member.displayName}`} value={editing.name} maxLength={100} autoFocus
              onChangeText={(name) => setEditing({ id: member.id, name })} style={styles.input} /> :
              <Text style={styles.label}>{member.displayName}{me ? " (bạn)" : ""}</Text>}
            <Text style={styles.detail}>{member.role === "owner" ? "Chủ chuyến" : member.role==="editor"?"Biên tập viên":member.joined ? "Đã vào app" : "Chưa vào app"}</Text>
            {editable && (owner || me) && (editing?.id === member.id ? <View style={local.actions}>
              <PreviewButton label="Lưu tên" disabled={busy || !editing.name.trim()} onPress={() => void act(async () => {
                await tripRequest(`${base}/members/${member.id}`, "PATCH", { displayName: editing.name.trim() });
                setEditing(undefined);
              }, "Đã đổi tên.")} />
              <PreviewButton label="Thôi" secondary onPress={() => setEditing(undefined)} />
            </View> : <View style={local.actions}>
              <Text accessibilityRole="button" style={styles.link} onPress={() => setEditing({ id: member.id, name: member.displayName })}>Đổi tên</Text>
              {owner && !me && member.joined && <PreviewButton secondary disabled={busy} label={member.role==="editor"?"Thu hồi quyền sửa lịch":"Cấp quyền sửa lịch"} onPress={()=>void act(()=>tripRequest(base+"/collaboration","POST",{action:"role",memberId:member.id,role:member.role==="editor"?"member":"editor"}),"Đã cập nhật quyền.")}/>}
              {owner && !member.joined && <Text accessibilityRole="button" style={styles.link} onPress={() => issue(member)}>Gửi link riêng</Text>}
              {owner && member.role !== "owner" && <Text accessibilityRole="button" style={[styles.link, local.danger]} onPress={() => setConfirm({ kind: "remove", member })}>Xoá</Text>}
              {!owner && me && <Text accessibilityRole="button" style={[styles.link, local.danger]} onPress={() => setConfirm({ kind: "leave", member })}>Rời chuyến</Text>}
            </View>)}
          </View>
        </View>;
      })}
      {confirm && <View style={styles.errorBanner}>
        <Text style={styles.text}>{confirm.kind === "remove"
          ? `Xoá ${confirm.member.displayName} khỏi chuyến? Lịch sử chi tiêu vẫn giữ lại.`
          : "Rời chuyến đi này? Bạn sẽ không xem được chuyến nữa."}</Text>
        <PreviewButton label={confirm.kind === "remove" ? "Xoá thành viên" : "Rời chuyến"} disabled={busy} onPress={() => {
          const target = confirm;
          setConfirm(undefined);
          if (target.kind === "remove") void act(() => tripRequest(`${base}/members/${target.member.id}`, "DELETE"), "Đã xoá thành viên.");
          else void act(async () => {
            await tripRequest(`${base}/leave`, "POST");
            router.dismissTo("/trips");
          });
        }} />
        <PreviewButton label="Không" secondary onPress={() => setConfirm(undefined)} />
      </View>}
    </View>}
    {data && owner && editable && <View style={styles.card}>
      <Text accessibilityRole="header" style={styles.label}>Thêm bạn</Text>
      <Text style={styles.detail}>Thêm tên trước để chia tiền và giao hành lý, rồi gửi link riêng cho bạn đó khi tiện.</Text>
      <TextInput accessibilityLabel="Tên bạn đồng hành" placeholder="Ví dụ: Minh" placeholderTextColor="#55646b" value={newName} maxLength={100}
        onChangeText={setNewName} style={styles.input} />
      <PreviewButton label="Thêm vào chuyến" disabled={busy || !newName.trim()} onPress={() => void act(async () => {
        await tripRequest(`${base}/members`, "POST", { displayName: newName.trim() });
        setNewName("");
      }, "Đã thêm thành viên.")} />
      <PreviewButton label="Tạo link mời chung" secondary disabled={busy} onPress={() => issue()} />
    </View>}
    {link && <View style={styles.card}>
      <Text accessibilityRole="header" style={styles.label}>{link.label}</Text>
      <Text selectable style={styles.text}>{link.url}</Text>
      <Text style={styles.detail}>Hết hạn {new Date(link.expiresAt).toLocaleString("vi-VN")}. Gửi qua Zalo hoặc Messenger.</Text>
      <View style={local.actions}>
        <PreviewButton label="Sao chép" onPress={() => void copy(link.url)} />
        <PreviewButton label="Chia sẻ" secondary onPress={() => void Share.share({ message: `Tham gia chuyến “${data?.title ?? ""}” trên TravelGo: ${link.url}` })} />
      </View>
    </View>}
    {owner && !!invites.data?.length && <View style={styles.card}>
      <Text accessibilityRole="header" style={styles.label}>Link đang mở</Text>
      {invites.data.map((invite) => <View key={invite.id} style={local.inviteRow}>
        <View style={local.info}>
          <Text style={styles.text}>{invite.targetDisplayName ? `Riêng cho ${invite.targetDisplayName}` : "Link chung"}</Text>
          <Text style={styles.detail}>Hết hạn {new Date(invite.expiresAt).toLocaleString("vi-VN")}</Text>
        </View>
        <Text accessibilityRole="button" style={[styles.link, local.danger]} onPress={() => void act(() => tripRequest(`${base}/invites/${invite.id}`, "DELETE"), "Đã thu hồi link.")}>Thu hồi</Text>
      </View>)}
    </View>}
  </PreviewLayout>;
}

const local = StyleSheet.create({
  row: { flexDirection: "row", gap: 12, alignItems: "flex-start", paddingVertical: 6 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: stitchColors.mint, alignItems: "center", justifyContent: "center" },
  avatarText: { color: stitchColors.primaryDark, fontWeight: "800", fontSize: 16 },
  info: { flex: 1, gap: 4 },
  actions: { flexDirection: "row", flexWrap: "wrap", columnGap: 16, alignItems: "center" },
  danger: { color: stitchColors.error },
  inviteRow: { flexDirection: "row", alignItems: "center", gap: 12 },
});
