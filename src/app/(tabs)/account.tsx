import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { useProfile } from "@/features/account/useProfile";
import { useSession } from "@/features/account/SessionProvider";
import { ProfileIdentity } from "@/features/account/ProfileIdentity";
import { PreviewButton, PreviewLayout, previewStyles, stitchColors } from "@/features/stitch-preview/PreviewLayout";
import { InternalLink } from "@/features/stitch-preview/InternalLink";
import { TripList } from "@/features/trips/TripList";
import type { Profile } from "@/features/account/SessionProvider";
import { formatVnd } from "@/features/trips/tripTypes";
import { bankName } from "@/lib/vietqr";

function Stat({ label, value }: { label: string; value: string }) {
  return <View style={local.stat}>
    <Text style={local.statValue}>{value}</Text>
    <Text style={previewStyles.detail}>{label}</Text>
  </View>;
}

const demoProfile: Profile = { id: "demo-profile", displayName: "Nguyễn An", phone: null, avatarUrl: null, bank: null };

export default function AccountScreen() {
  const router = useRouter();
  const { demo } = useLocalSearchParams<{ demo?: string }>();
  const demoMode = demo === "1";
  const { authenticated, signOut } = useSession();
  const { value, error, retry } = useProfile();
  const [response, setResponse] = useState<string>();
  const [busy, setBusy] = useState(false);
  const { tripRequest } = useSession();
  const [stats, setStats] = useState<{ tripCount: number; completedTripCount: number; totalPaid: number }>();
  useFocusEffect(useCallback(() => {
    if (!authenticated || demoMode) return;
    let active = true;
    tripRequest<{ tripCount: number; completedTripCount: number; totalPaid: number }>("/me/stats")
      .then((value) => { if (active) setStats(value); })
      .catch(() => undefined);
    return () => { active = false; };
  }, [authenticated, demoMode, tripRequest]));

  async function logout() {
    if (busy) return;
    setBusy(true);
    setResponse(undefined);
    try {
      await signOut();
      router.replace("/");
    } catch (failure) {
      setResponse(failure instanceof Error ? failure.message : "Chưa đăng xuất được.");
    } finally {
      setBusy(false);
    }
  }

  const identity = demoMode ? demoProfile : value;
  const editHref = demoMode ? "/account/edit?demo=1" : "/account/edit";
  const hero = (!authenticated || identity) && <ProfileIdentity profile={identity} demo={demoMode} action={
    identity ? <InternalLink href={editHref} style={local.profileAction}>Chỉnh sửa hồ sơ <Text aria-hidden>›</Text></InternalLink> :
      <InternalLink href="/account/sign-in" style={local.profileAction}>Mở đăng nhập <Text aria-hidden>›</Text></InternalLink>
  } />;

  return (
    <PreviewLayout title="Hồ sơ" subtitle="Thông tin tài khoản TravelGo" backHref="/" backLabel="Trang chủ" root hero={hero || undefined}>
      {demoMode ? <>
        <View style={previewStyles.card}>
          <Text accessibilityRole="header" style={local.sectionTitle}>Hành trình đã đi</Text>
          <Text style={previewStyles.badge}>Minh họa</Text>
          <Text style={previewStyles.text}>Khám phá Đà Nẵng 3 ngày 2 đêm</Text>
          <Text style={previewStyles.detail}>Đã hoàn thành · 15/06/2025 – 17/06/2025</Text>
        </View>
        <View style={[previewStyles.card, local.bankCard]}>
          <Text accessibilityRole="header" style={local.bankTitle}>Tài khoản nhận tiền nhóm VietQR</Text>
          <Text style={previewStyles.badge}>Minh họa</Text>
          <Text style={local.bankDetail}>Ngân hàng Quân Đội · Nguyễn An</Text>
        </View>
      </> : authenticated ? <>
        {(!value || error) && <View style={previewStyles.card}>
          {!value && !error && <Text accessibilityLiveRegion="polite" style={previewStyles.text}>Đang tải hồ sơ…</Text>}
          {error && <>
            <Text accessibilityRole="alert" style={previewStyles.error}>{error}</Text>
            <PreviewButton label="Thử tải lại hồ sơ" secondary onPress={retry} />
          </>}
        </View>}
        {stats && <View style={[previewStyles.card, local.stats]}>
          <Stat label="Chuyến đi" value={String(stats.tripCount)} />
          <Stat label="Đã đi" value={String(stats.completedTripCount)} />
          <Stat label="Đã chi trả" value={formatVnd(stats.totalPaid)} />
        </View>}
        <View style={[previewStyles.card, local.bankCard]}>
          <Text accessibilityRole="header" style={local.bankTitle}>Tài khoản nhận tiền nhóm VietQR</Text>
          {value?.bank
            ? <Text style={local.bankDetail}>{bankName(value.bank.bin)} · ••••{value.bank.accountNumber.slice(-4)} · {value.bank.accountName}</Text>
            : <Text style={local.bankDetail}>Chưa thêm. Bạn bè cần thông tin này để chuyển trả bạn bằng VietQR.</Text>}
          <InternalLink href="/account/edit" style={local.bankAction}>{value?.bank ? "Đổi tài khoản ›" : "Thêm tài khoản ›"}</InternalLink>
        </View>
        <TripList title="Chuyến sắp tới" when="upcoming" />
        <TripList title="Hành trình đã đi" when="past" />
      </> : null}
      <View style={previewStyles.card}>
        <Text accessibilityRole="header" style={local.sectionTitle}>Lối tắt</Text>
        <InternalLink href="/favorites" style={local.shortcut}>Yêu thích <Text aria-hidden>›</Text></InternalLink>
      </View>
      {authenticated && !demoMode && <>
        {response && <Text accessibilityRole="alert" style={previewStyles.error}>{response}</Text>}
        <PreviewButton label={busy ? "Đang đăng xuất…" : "Đăng xuất"} onPress={() => void logout()} disabled={busy} />
      </>}
    </PreviewLayout>
  );
}

const local = StyleSheet.create({
  profileAction: { color: stitchColors.primaryDark, backgroundColor: stitchColors.low, fontWeight: "700", minHeight: 44, paddingHorizontal: 14, paddingVertical: 12, borderRadius: 22, overflow: "hidden" },
  sectionTitle: { color: stitchColors.ink, fontSize: 18, fontWeight: "800" },
  shortcut: { color: stitchColors.primaryDark, fontWeight: "700", minHeight: 44, paddingVertical: 12 },
  bankCard: { backgroundColor: stitchColors.primaryDark, alignItems: "flex-start", padding: 18, borderRadius: 28 },
  bankTitle: { color: stitchColors.card, fontSize: 18, fontWeight: "800" },
  bankDetail: { color: stitchColors.mint, fontSize: 14 },
  bankAction: { color: stitchColors.card, fontWeight: "800", minHeight: 44, paddingVertical: 12 },
  stats: { flexDirection: "row", justifyContent: "space-around", paddingVertical: 16 },
  stat: { alignItems: "center", gap: 2, flex: 1 },
  statValue: { color: stitchColors.primaryDark, fontSize: 18, fontWeight: "800" },
});
