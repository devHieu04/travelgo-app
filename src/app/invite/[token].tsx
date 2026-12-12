import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Text, View } from "react-native";

import { useSession } from "@/features/account/SessionProvider";
import { PreviewButton, PreviewLayout, previewStyles as styles } from "@/features/stitch-preview/PreviewLayout";
import { inviteTokenFrom } from "@/features/trips/inviteLink";
import type { InvitePreview } from "@/features/trips/tripTypes";
import { ApiError, apiRequest } from "@/lib/api";
import { formatVnDate } from "@/lib/money";

/**
 * Mở từ link mời (travelgo://invite/<token>): xem trước chuyến rồi mới
 * tham gia. Chưa đăng nhập thì giữ lời mời, đăng nhập xong quay lại đây.
 */
export default function InviteScreen() {
  const params = useLocalSearchParams<{ token?: string }>();
  const token = inviteTokenFrom(params.token ?? "");
  const { authenticated, tripRequest, setPendingInvite } = useSession();
  const [preview, setPreview] = useState<InvitePreview>();
  const [error, setError] = useState<{ message: string; gone?: boolean }>();
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!token) return;
    let active = true;
    apiRequest<InvitePreview>(`/invites/${encodeURIComponent(token)}`)
      .then((value) => { if (active) setPreview(value); })
      .catch((failure: unknown) => {
        if (!active) return;
        const gone = failure instanceof ApiError && (failure.status === 410 || failure.status === 404);
        setError({ message: failure instanceof Error ? failure.message : "Chưa mở được lời mời.", gone });
        if (gone) setPendingInvite(null);
      });
    return () => { active = false; };
  }, [token, setPendingInvite]);

  async function join() {
    if (!token) return;
    setBusy(true);
    try {
      const result = await tripRequest<{ tripId: string; memberId: string }>("/invites/accept", "POST", { token });
      setPendingInvite(null);
      router.replace({ pathname: "/trip", params: { tripId: result.tripId, joined: "1" } });
    } catch (failure) {
      setError({ message: failure instanceof Error ? failure.message : "Chưa tham gia được chuyến đi." });
      setBusy(false);
    }
  }

  function signInFirst() {
    if (!token) return;
    setPendingInvite(token);
    router.push("/account/sign-in");
  }

  return <PreviewLayout title="Lời mời tham gia" subtitle="Cùng lên kế hoạch chuyến đi" backHref="/trips" backLabel="Về Chuyến đi" onBack={() => setPendingInvite(null)}>
    {!token && <Text accessibilityRole="alert" style={styles.error}>Link mời không hợp lệ.</Text>}
    {token && !preview && !error && <Text style={styles.text}>Đang mở lời mời…</Text>}
    {error && <View style={styles.card}>
      <Text accessibilityRole="alert" style={styles.error}>{error.message}</Text>
      {error.gone && <Text style={styles.detail}>Nhờ chủ chuyến gửi link mới.</Text>}
    </View>}
    {preview && <View style={styles.card}>
      <Text style={styles.badge}>{preview.ownerName ? `${preview.ownerName} mời bạn` : "Bạn được mời"}</Text>
      <Text accessibilityRole="header" style={styles.title}>{preview.title}</Text>
      <Text style={styles.text}>
        {[preview.destinationName, `${preview.daysCount} ngày`, preview.startDate && `khởi hành ${formatVnDate(preview.startDate)}`].filter(Boolean).join(" · ")}
      </Text>
      <Text style={styles.detail}>{preview.memberCount} thành viên: {preview.memberNames.join(", ")}</Text>
      {preview.target && <View style={styles.successBanner}>
        <Text style={styles.success}>Link này dành cho “{preview.target.displayName}”. Khoản chi đã ghi cho tên này sẽ chuyển sang tài khoản của bạn.</Text>
      </View>}
      {authenticated
        ? <PreviewButton label={busy ? "Đang tham gia…" : "Tham gia chuyến đi"} disabled={busy} onPress={() => void join()} />
        : <PreviewButton label="Đăng nhập để tham gia" onPress={signInFirst} />}
      <Text style={styles.detail}>Link hết hạn {new Date(preview.expiresAt).toLocaleString("vi-VN")}.</Text>
    </View>}
  </PreviewLayout>;
}
