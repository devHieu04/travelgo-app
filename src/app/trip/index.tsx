import * as Linking from "expo-linking";
import { Link, useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Platform, Share, StyleSheet, Text, View } from "react-native";

import { testSignInEnabled } from "@/features/account/testAuthApi";
import { useTestSession } from "@/features/account/TestSessionProvider";
import { PreviewButton, PreviewLayout, previewStyles as styles, stitchColors } from "@/features/stitch-preview/PreviewLayout";
import { EditItineraryItem } from "@/features/trips/EditItineraryItem";
import { ItemFeedback } from "@/features/trips/ItemFeedback";
import { TripList } from "@/features/trips/TripList";
import { TripSources } from "@/features/trips/TripSources";
import { TripSectionTabs } from "@/features/trips/TripSectionTabs";
import { demoTrip, useTripData } from "@/features/trips/useTripData";
import { formatVnd, type ItineraryItem, type TripDetail, type TripInvite } from "@/features/trips/tripTypes";

export default function TripScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ tripId?: string; invite?: string; placeId?: string }>();
  const tripId = typeof params.tripId === "string" ? params.tripId : undefined;
  const received = typeof params.invite === "string" ? params.invite : undefined;
  const placeId = typeof params.placeId === "string" ? params.placeId : undefined;
  const demoMode = tripId === "demo";
  const { authenticated, tripRequest, pendingInvite, setPendingInvite } = useTestSession();
  const [state, setState] = useState<{ source: typeof tripRequest; id: string; trip?: TripDetail; error?: string }>();
  const [issued, setIssued] = useState<{ source: typeof tripRequest; tripId: string; invite: TripInvite }>();
  const [notice, setNotice] = useState<string>();
  const [actionError, setActionError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [day, setDay] = useState(1);
  const [editingItem, setEditingItem] = useState<string>();
  const itinerary = useTripData<ItineraryItem[]>(tripId, "/itinerary");

  useEffect(() => {
    if (!received || !testSignInEnabled) return;
    setPendingInvite(received);
    router.replace(authenticated ? "/trip" : "/account/sign-in");
  }, [authenticated, received, router, setPendingInvite]);

  const loadTrip = useCallback(async (isActive: () => boolean) => {
    if (!authenticated || !tripId) return;
    try {
      const trip = await tripRequest<TripDetail>(`/trips/${encodeURIComponent(tripId)}`);
      if (isActive()) setState({ source: tripRequest, id: tripId, trip });
    } catch (error) {
      if (isActive()) setState({ source: tripRequest, id: tripId, error: error instanceof Error ? error.message : "Chưa đọc được chuyến đi." });
    }
  }, [authenticated, tripId, tripRequest]);

  useFocusEffect(useCallback(() => {
    let active = true;
    void loadTrip(() => active);
    return () => { active = false; };
  }, [loadTrip]));

  const current = state?.source === tripRequest && state.id === tripId ? state : undefined;
  const trip = demoMode ? demoTrip : current?.trip;
  const activeDay = trip && day > trip.daysCount ? 1 : day;
  const currentInvite = issued?.source === tripRequest && issued.tripId === tripId ? issued.invite : undefined;
  const inviteUrl = currentInvite ? Linking.createURL("/trip", { queryParams: { invite: currentInvite.token } }) : undefined;

  async function act(operation: () => Promise<void>) {
    if (busy) return;
    setActionError(undefined);
    setNotice(undefined);
    setBusy(true);
    try {
      await operation();
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Chưa thực hiện được thao tác.");
    } finally {
      setBusy(false);
    }
  }

  function issue(targetMemberId?: string) {
    if (!trip) return;
    void act(async () => {
      const invite = await tripRequest<TripInvite>(`/trips/${trip.id}/invites`, "POST", targetMemberId ? { targetMemberId } : {});
      setIssued({ source: tripRequest, tripId: trip.id, invite });
      setNotice("Đã tạo lời mời.");
    });
  }

  return <PreviewLayout title={trip ? "Lịch trình" : "Chuyến đi"} subtitle="Chuyến đi và lời mời của bạn"
    backHref="/account" backLabel="Trang cá nhân" notice={authenticated ? "Tài khoản thử nghiệm" : "Chế độ khách"} tripId={tripId} tab="trip"
    hero={trip && <View style={local.hero}>
      <Text style={local.heroCaption}>{trip.startDate ?? "Chưa chốt ngày đi"}</Text>
      <Text accessibilityRole="header" style={local.heroTitle}>{trip.title}</Text>
      <Text style={local.heroCaption}>{trip.daysCount} ngày · {trip.members.length} thành viên</Text>
    </View>}>
    {trip && <TripSectionTabs tripId={trip.id} active="itinerary" />}
    {notice && <View style={styles.successBanner}><Text accessibilityRole="alert" style={styles.success}>{notice}</Text></View>}
    {!authenticated && !demoMode && <View style={styles.card}>
      <Text style={styles.text}>{testSignInEnabled ? "Đăng nhập bằng tài khoản thử nghiệm để mở chuyến đi." : "Chuyến đi riêng tư cần phiên kiểm thử."}</Text>
      {testSignInEnabled && <Link href={{ pathname: "/account/sign-in", params: placeId ? { placeId } : {} }} style={styles.link}>Mở đăng nhập</Link>}
    </View>}
    {(authenticated || demoMode) && pendingInvite && <View style={styles.card}>
      <Text style={styles.label}>Lời mời tham gia chuyến</Text>
      <PreviewButton label="Chấp nhận lời mời" disabled={busy} onPress={() => void act(async () => {
        const result = await tripRequest<{ tripId: string }>("/invites/accept", "POST", { token: pendingInvite });
        setPendingInvite(null);
        router.replace({ pathname: "/trip", params: { tripId: result.tripId } });
        setNotice("Đã tham gia chuyến đi.");
      })} />
      <PreviewButton label="Hủy lời mời đang mở" secondary disabled={busy} onPress={() => { setPendingInvite(null); setActionError(undefined); }} />
    </View>}
    {authenticated && !tripId && !pendingInvite && <TripList placeId={placeId} />}
    {!demoMode && authenticated && tripId && !current && <Text style={styles.text}>Đang tải chuyến đi…</Text>}
    {current?.error && <View style={styles.card}>
      <Text accessibilityRole="alert" style={styles.error}>{current.error}</Text>
      <PreviewButton label="Thử tải lại chuyến" secondary onPress={() => void loadTrip(() => true)} />
    </View>}
    {trip && <View style={styles.card}>
      <Text accessibilityRole="header" style={styles.label}>Thành viên</Text>
      {trip.members.map((member) => <View key={member.id}>
        <Text style={styles.text}>{member.displayName}{member.role === "owner" ? " · Chủ chuyến" : !member.joined ? " · Chưa nhận lời mời" : ""}</Text>
        {trip.membershipRole === "owner" && !member.joined && trip.status !== "cancelled" && <PreviewButton label={`Tạo link riêng cho ${member.displayName}`} onPress={() => issue(member.id)} disabled={busy} secondary />}
      </View>)}
      {trip.membershipRole === "owner" && trip.status !== "cancelled" && <PreviewButton label="Tạo link mời chung" onPress={() => issue()} disabled={busy} />}
    </View>}
    {trip && <View style={styles.card}>
      <Text accessibilityRole="header" style={styles.label}>Lịch trình</Text>
      <View style={styles.row}>{Array.from({ length: trip.daysCount }, (_, index) => index + 1).map((index) => <PreviewButton key={index} label={`Ngày ${index}`} secondary={activeDay !== index} onPress={() => { setDay(index); setEditingItem(undefined); }} />)}</View>
      {placeId && trip.membershipRole === "owner" && trip.status === "planning" && <PreviewButton label={`Thêm vào ngày ${activeDay}`} disabled={busy} onPress={() => void act(async () => {
        await tripRequest(`/trips/${trip.id}/itinerary`, "POST", { dayIndex: activeDay, placeId });
        setNotice(`Đã thêm địa điểm vào ngày ${activeDay}.`);
        router.setParams({ placeId: undefined });
        await itinerary.reload();
      })} />}
      {itinerary.loading && <Text style={styles.text}>Đang tải lịch trình…</Text>}
      {itinerary.error && <><Text accessibilityRole="alert" style={styles.error}>{itinerary.error}</Text><PreviewButton label="Thử tải lại lịch trình" secondary onPress={() => void itinerary.reload()} /></>}
      {itinerary.data?.filter(({ dayIndex }) => dayIndex === activeDay).map((item) => <View key={item.id} style={local.timelineItem}>
        <View style={styles.row}>
          <Text style={styles.text}>{item.title}</Text>
          <Link href={{ pathname: "/trip/estimate", params: { tripId: trip.id, itemId: item.id } }} style={styles.link}>Dự trù</Link>
        </View>
        {(item.startTime || item.durationMinutes !== null) && <Text style={styles.detail}>{[item.startTime?.slice(0, 5), item.durationMinutes !== null ? `${item.durationMinutes} phút` : null].filter(Boolean).join(" · ")}</Text>}
        {item.note && <Text style={styles.detail}>{item.note}</Text>}
        {trip.membershipRole === "owner" && trip.status === "planning" && (editingItem === item.id ?
          <EditItineraryItem tripId={trip.id} item={item} daysCount={trip.daysCount} onCancel={() => setEditingItem(undefined)} onSaved={async (savedDay) => {
            setEditingItem(undefined);
            setDay(savedDay);
            setNotice("Đã cập nhật hoạt động.");
            await itinerary.reload();
          }} /> : <PreviewButton label={`Sửa hoạt động ${item.title}`} secondary onPress={() => setEditingItem(item.id)} />)}
        <ItemFeedback tripId={trip.id} itemId={item.id} canWrite={trip.status === "planning"} />
      </View>)}
      {itinerary.data && !itinerary.data.some(({ dayIndex }) => dayIndex === activeDay) && <Text style={styles.detail}>Ngày này chưa có hoạt động.</Text>}
      <View style={styles.row}>
        <Link href={{ pathname: "/trip/budget", params: { tripId: trip.id } }} style={styles.link}>Chi phí</Link>
        <Link href={{ pathname: "/trip/packing", params: { tripId: trip.id } }} style={styles.link}>Hành lý</Link>
      </View>
    </View>}
    {trip && currentInvite && inviteUrl && <View style={styles.card}>
      <Text style={styles.label}>Link mời</Text>
      <Text selectable style={styles.text}>{inviteUrl}</Text>
      <Text style={styles.detail}>Hết hạn {new Date(currentInvite.expiresAt).toLocaleString("vi-VN")}</Text>
      {Platform.OS !== "web" && <PreviewButton label="Chia sẻ lời mời" secondary onPress={() => void act(async () => { await Share.share({ message: inviteUrl }); })} />}
      <PreviewButton label="Thu hồi link này" secondary disabled={busy} onPress={() => void act(async () => {
        await tripRequest(`/trips/${trip.id}/invites/${currentInvite.id}`, "DELETE");
        setIssued(undefined);
        setNotice("Đã thu hồi lời mời.");
      })} />
    </View>}
    {trip && <TripSources key={trip.id} trip={trip} empty={itinerary.data?.length === 0} onApplied={itinerary.reload} />}
    {trip && demoMode && <>
      <View style={local.sectionHeader}>
        <Text accessibilityRole="header" style={local.sectionTitle}>Bình luận chuyến đi</Text>
        <Text style={styles.badge}>2 trao đổi</Text>
      </View>
      <View style={local.commentCard}>
        <Text style={styles.label}>Nguyễn An</Text>
        <Text style={styles.text}>Mình đã book homestay gần biển Mỹ Khê rồi nhé. Bãi đồ bộ 3 phút là tới cát mịn luôn!</Text>
        <Text style={styles.detail}>09:15</Text>
      </View>
      <View style={local.commentCard}>
        <Text style={styles.label}>Lê Bảo</Text>
        <Text style={styles.text}>Tuyệt vời An ơi! Tối ngày 1 nhớ ghé Năm Đảnh sớm nhé.</Text>
        <Text style={styles.detail}>10:45</Text>
      </View>
      <View style={local.demoSection}>
        <View style={local.sectionHeader}>
          <Text accessibilityRole="header" style={local.sectionTitle}>Ngân sách chuyến đi</Text>
          <Text style={styles.badge}>37%</Text>
        </View>
        <Text style={styles.detail}>Tổng ngân sách</Text>
        <Text style={styles.title}>{formatVnd(5000000)}</Text>
        <Text style={styles.detail}>Đã chi tiêu · {formatVnd(600000)}</Text>
        <PreviewButton label="Thêm khoản chi tiêu mới" onPress={() => router.push({ pathname: "/trip/expense", params: { tripId: "demo" } })} />
      </View>
      <View style={local.demoSection}>
        <View style={local.sectionHeader}>
          <Text accessibilityRole="header" style={local.sectionTitle}>Tiến độ chuẩn bị</Text>
          <Text style={styles.badge}>1/3 Đã chuẩn bị</Text>
        </View>
        <Text style={styles.detail}>Đồ dùng cá nhân &amp; Y tế</Text>
        <Text style={styles.text}>Kem chống nắng SPF 50+ · Đã xong</Text>
        <PreviewButton label="Thêm đồ dùng mới vào hành lý" secondary onPress={() => router.push({ pathname: "/trip/packing/new", params: { tripId: "demo" } })} />
      </View>
    </>}
    {actionError && <Text accessibilityRole="alert" style={styles.error}>{actionError}</Text>}
  </PreviewLayout>;
}

const local = StyleSheet.create({
  hero: { backgroundColor: stitchColors.primaryDark, borderRadius: 28, padding: 24, gap: 10, minHeight: 190, justifyContent: "flex-end", shadowColor: stitchColors.primaryDark, shadowOpacity: 0.2, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 3 },
  heroTitle: { color: stitchColors.card, fontSize: 30, lineHeight: 35, fontWeight: "800", letterSpacing: -0.5 },
  heroCaption: { color: stitchColors.mint, fontSize: 13, lineHeight: 19, fontWeight: "700" },
  timelineItem: { borderLeftColor: stitchColors.primary, borderLeftWidth: 3, padding: 12, borderRadius: 14, backgroundColor: stitchColors.low, gap: 7 },
  sectionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  sectionTitle: { color: stitchColors.ink, fontSize: 20, fontWeight: "800", letterSpacing: -0.3 },
  commentCard: { padding: 16, borderRadius: 24, backgroundColor: stitchColors.card, gap: 6, shadowColor: "#182044", shadowOpacity: 0.06, shadowRadius: 12, shadowOffset: { width: 0, height: 5 }, elevation: 2 },
  demoSection: { padding: 18, borderRadius: 26, backgroundColor: stitchColors.card, gap: 10, shadowColor: "#182044", shadowOpacity: 0.06, shadowRadius: 12, shadowOffset: { width: 0, height: 5 }, elevation: 2 },
});
