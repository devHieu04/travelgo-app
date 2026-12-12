import * as Linking from "expo-linking";
import { useFocusEffect, useLocalSearchParams, useRouter, type Href } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Platform, Pressable, ScrollView, Share, StyleSheet, Text, View } from "react-native";

import { testSignInEnabled } from "@/features/account/testAuthApi";
import { useTestSession } from "@/features/account/TestSessionProvider";
import { listDestinations } from "@/features/places/catalogueApi";
import { PreviewButton, PreviewLayout, previewStyles as styles, stitchColors } from "@/features/stitch-preview/PreviewLayout";
import { ScenicCover } from "@/features/stitch-preview/ScenicCover";
import { InternalLink } from "@/features/stitch-preview/InternalLink";
import { EditItineraryItem } from "@/features/trips/EditItineraryItem";
import { ItemFeedback } from "@/features/trips/ItemFeedback";
import { TripList } from "@/features/trips/TripList";
import { TripSources } from "@/features/trips/TripSources";
import { TripSectionTabs } from "@/features/trips/TripSectionTabs";
import { demoTrip, useTripData } from "@/features/trips/useTripData";
import { formatVnd, type ItineraryItem, type TripDetail, type TripInvite } from "@/features/trips/tripTypes";

const statusLabels: Record<TripDetail["status"], string> = { planning: "Đang lên kế hoạch", finalized: "Đã chốt", cancelled: "Đã hủy" };

function initials(name: string) {
  return name.trim().split(/\s+/).slice(-2).map((part) => Array.from(part)[0]).join("").toUpperCase();
}

function TripHero({ trip }: { trip: TripDetail }) {
  const [destination, setDestination] = useState<{ id: string; name: string }>();
  const destinationId = trip.destinationId;
  const demo = trip.id === "demo";

  useEffect(() => {
    if (demo || !destinationId) return;
    let active = true;
    void listDestinations().then((entries) => {
      const match = entries.find(({ id }) => id === destinationId);
      if (active && match) setDestination(match);
    }).catch(() => undefined);
    return () => { active = false; };
  }, [demo, destinationId]);

  const name = destination?.id === destinationId ? destination?.name : undefined;
  const date = trip.startDate ? trip.startDate.split("-").reverse().join("/") : "Chưa chốt ngày đi";

  return <ScenicCover photo={demo || name === "Đà Nẵng"}>
    <Text style={local.heroTag}>{demo ? "CHUYẾN ĐI MẪU" : statusLabels[trip.status]}</Text>
    <Text accessibilityRole="header" style={local.heroTitle}>{trip.title}</Text>
    <Text style={local.heroCaption}>{date} · {trip.daysCount} ngày</Text>
    <View style={local.heroMembers}>
      {trip.members.slice(0, 4).map((member) => <View key={member.id} style={local.heroAvatar} aria-hidden>
        <Text style={local.avatarText}>{initials(member.displayName)}</Text>
      </View>)}
      <Text style={local.heroCaption}>{trip.members.length} thành viên</Text>
    </View>
  </ScenicCover>;
}

export default function TripScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ tripId?: string; invite?: string; placeId?: string; fromPlace?: string; tripFrom?: string }>();
  const tripId = typeof params.tripId === "string" ? params.tripId : undefined;
  const received = typeof params.invite === "string" ? params.invite : undefined;
  const placeId = typeof params.placeId === "string" ? params.placeId : undefined;
  const fromPlace = params.fromPlace === "catalogue" || params.fromPlace === "detail" ? params.fromPlace : undefined;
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
  const dayItems = itinerary.data?.filter(({ dayIndex }) => dayIndex === activeDay);
  const currentInvite = issued?.source === tripRequest && issued.tripId === tripId ? issued.invite : undefined;
  const inviteUrl = currentInvite ? Linking.createURL("/trip", { queryParams: { invite: currentInvite.token } }) : undefined;
  const choosingPlace = !demoMode && !!placeId;
  const placeParams = placeId ? { placeId, ...(fromPlace && { fromPlace }) } : {};
  const fromHome = params.tripFrom === "home";
  let backHref: Href = demoMode || fromHome ? "/" : "/account";
  let backLabel = demoMode || fromHome ? "Trang chủ" : "Trang cá nhân";
  if (choosingPlace) {
    if (tripId) {
      backHref = { pathname: "/trip", params: placeParams };
      backLabel = "Chọn chuyến khác";
    } else if (fromPlace === "detail") {
      backHref = { pathname: "/places/[placeId]", params: { placeId } };
      backLabel = "Về chi tiết địa điểm";
    } else {
      backHref = "/places";
      backLabel = "Về Khám phá";
    }
  }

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
    backHref={backHref} backLabel={backLabel} dismissBack={choosingPlace || demoMode} onBack={pendingInvite ? () => setPendingInvite(null) : undefined} notice={authenticated ? "Tài khoản thử nghiệm" : "Chế độ khách"} tripId={tripId} tab="trip"
    hero={trip && <TripHero trip={trip} />}>
    {trip && <TripSectionTabs tripId={trip.id} active="itinerary" />}
    {notice && <View style={styles.successBanner}>
      <Text accessibilityRole="alert" style={styles.success}>{notice}</Text>
      <Text accessibilityRole="button" style={styles.link} onPress={() => setNotice(undefined)}>Đóng thông báo</Text>
    </View>}
    {!authenticated && !demoMode && <View style={styles.card}>
      <Text style={styles.text}>{testSignInEnabled ? "Đăng nhập bằng tài khoản thử nghiệm để mở chuyến đi." : "Chuyến đi riêng tư cần phiên kiểm thử."}</Text>
      {testSignInEnabled && <InternalLink href={{ pathname: "/account/sign-in", params: { next: "trip", ...(tripId && { tripId }), ...placeParams } }} style={styles.link}>Mở đăng nhập</InternalLink>}
    </View>}
    {authenticated && !demoMode && pendingInvite && <View style={styles.card}>
      <Text style={styles.label}>Lời mời tham gia chuyến</Text>
      <PreviewButton label="Chấp nhận lời mời" disabled={busy} onPress={() => void act(async () => {
        const result = await tripRequest<{ tripId: string }>("/invites/accept", "POST", { token: pendingInvite });
        setPendingInvite(null);
        router.setParams({ tripId: result.tripId, placeId: undefined });
        setNotice("Đã tham gia chuyến đi.");
      })} />
      <PreviewButton label="Hủy lời mời đang mở" secondary disabled={busy} onPress={() => { setPendingInvite(null); setActionError(undefined); }} />
      {actionError && <Text accessibilityRole="alert" style={styles.error}>{actionError}</Text>}
    </View>}
    {authenticated && !tripId && !pendingInvite && <TripList placeId={placeId} fromPlace={fromPlace} />}
    {!demoMode && authenticated && tripId && !current && <Text style={styles.text}>Đang tải chuyến đi…</Text>}
    {current?.error && <View style={styles.card}>
      <Text accessibilityRole="alert" style={styles.error}>{current.error}</Text>
      <PreviewButton label="Thử tải lại chuyến" secondary onPress={() => void loadTrip(() => true)} />
    </View>}
    {trip && <View style={local.timeline}>
      <Text accessibilityRole="header" style={local.sectionTitle}>Lịch trình theo ngày</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={local.dayStrip}>
        {Array.from({ length: trip.daysCount }, (_, index) => index + 1).map((index) => <Pressable key={index} accessibilityRole="button" accessibilityState={{ selected: activeDay === index }}
          onPress={() => { setDay(index); setEditingItem(undefined); }} style={[local.dayTab, activeDay === index && local.activeDay]}>
          <Text style={[local.dayText, activeDay === index && local.activeDayText]}>Ngày {index}</Text>
        </Pressable>)}
      </ScrollView>
      {placeId && !demoMode && trip.membershipRole === "owner" && trip.status === "planning" && <PreviewButton label={`Thêm vào ngày ${activeDay}`} disabled={busy} onPress={() => void act(async () => {
        await tripRequest(`/trips/${trip.id}/itinerary`, "POST", { dayIndex: activeDay, placeId });
        setNotice(`Đã thêm địa điểm vào ngày ${activeDay}.`);
        router.setParams({ placeId: undefined, fromPlace: undefined });
        await itinerary.reload();
      })} />}
      {choosingPlace && (trip.membershipRole !== "owner" || trip.status !== "planning") && <Text accessibilityRole="alert" style={styles.error}>Chỉ chủ chuyến có thể thêm địa điểm vào chuyến đang lên kế hoạch.</Text>}
      {itinerary.loading && <Text style={styles.text}>Đang tải lịch trình…</Text>}
      {itinerary.error && <><Text accessibilityRole="alert" style={styles.error}>{itinerary.error}</Text><PreviewButton label="Thử tải lại lịch trình" secondary onPress={() => void itinerary.reload()} /></>}
      {dayItems?.map((item, index) => <View key={item.id} style={local.timelineRow}>
        <View style={local.marker} aria-hidden>
          <Text style={local.markerText}>{index + 1}</Text>
          {index < dayItems.length - 1 && <View style={local.track} />}
        </View>
        <View style={local.timelineItem}>
          <Text style={local.time}>{item.startTime?.slice(0, 5) ?? "Chưa đặt giờ"}{item.durationMinutes !== null && ` · ${item.durationMinutes} phút`}</Text>
          <Text accessibilityRole="header" style={styles.label}>{item.title}</Text>
          {item.note && <Text style={styles.detail}>{item.note}</Text>}
          <InternalLink href={{ pathname: "/trip/estimate", params: { tripId: trip.id, itemId: item.id } }} style={styles.link}>{item.estCostPerPerson === null ? "Dự trù" : `Dự trù · ${formatVnd(item.estCostPerPerson)}/người`}</InternalLink>
          {!demoMode && trip.membershipRole === "owner" && trip.status === "planning" && (editingItem === item.id ?
          <EditItineraryItem tripId={trip.id} item={item} daysCount={trip.daysCount} onCancel={() => setEditingItem(undefined)} onSaved={async (savedDay) => {
            setEditingItem(undefined);
            setDay(savedDay);
            setNotice("Đã cập nhật hoạt động.");
            await itinerary.reload();
          }} /> : <PreviewButton label={`Sửa hoạt động ${item.title}`} secondary onPress={() => setEditingItem(item.id)} />)}
          {!demoMode && <ItemFeedback tripId={trip.id} itemId={item.id} canWrite={trip.status === "planning"} />}
        </View>
      </View>)}
      {!itinerary.error && dayItems?.length === 0 && <View style={styles.card}><Text style={styles.detail}>Ngày này chưa có hoạt động.</Text></View>}
    </View>}
    {trip && <View style={styles.card}>
      <Text accessibilityRole="header" style={local.sectionTitle}>Thành viên</Text>
      {trip.members.map((member) => <View key={member.id} style={local.member}>
        <View style={local.memberHead}>
          <View style={local.memberAvatar}><Text aria-hidden style={local.avatarText}>{initials(member.displayName)}</Text></View>
          <View style={local.memberName}>
            <Text style={styles.label}>{member.displayName}</Text>
            <Text style={styles.detail}>{member.role === "owner" ? "Chủ chuyến" : !member.joined ? "Chưa nhận lời mời" : "Thành viên"}</Text>
          </View>
        </View>
        {!demoMode && trip.membershipRole === "owner" && !member.joined && trip.status !== "cancelled" && <PreviewButton label={`Tạo link riêng cho ${member.displayName}`} onPress={() => issue(member.id)} disabled={busy} secondary />}
      </View>)}
      {!demoMode && trip.membershipRole === "owner" && trip.status !== "cancelled" && <PreviewButton label="Tạo link mời chung" onPress={() => issue()} disabled={busy} />}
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
    {trip && !demoMode && <TripSources key={trip.id} trip={trip} empty={itinerary.data?.length === 0} onApplied={itinerary.reload} />}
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
    {actionError && !pendingInvite && <Text accessibilityRole="alert" style={styles.error}>{actionError}</Text>}
  </PreviewLayout>;
}

const local = StyleSheet.create({
  heroTitle: { color: stitchColors.card, fontSize: 30, lineHeight: 35, fontWeight: "800", letterSpacing: -0.5 },
  heroCaption: { color: stitchColors.mint, fontSize: 13, lineHeight: 19, fontWeight: "700" },
  heroTag: { alignSelf: "flex-start", color: stitchColors.primaryDark, backgroundColor: stitchColors.mint, overflow: "hidden", borderRadius: 15, paddingHorizontal: 10, paddingVertical: 5, fontSize: 11, fontWeight: "800", textTransform: "uppercase" },
  heroMembers: { flexDirection: "row", alignItems: "center", gap: 4 },
  heroAvatar: { width: 30, height: 30, borderRadius: 15, backgroundColor: stitchColors.mint, alignItems: "center", justifyContent: "center" },
  avatarText: { color: stitchColors.primaryDark, fontSize: 11, fontWeight: "800" },
  member: { gap: 8 },
  memberHead: { flexDirection: "row", alignItems: "center", gap: 10 },
  memberAvatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: stitchColors.mint, alignItems: "center", justifyContent: "center" },
  memberName: { flex: 1, gap: 2 },
  timeline: { gap: 12 },
  dayStrip: { gap: 8 },
  dayTab: { minHeight: 44, paddingHorizontal: 16, borderRadius: 22, backgroundColor: stitchColors.high, justifyContent: "center" },
  activeDay: { backgroundColor: stitchColors.primary },
  dayText: { color: stitchColors.primaryDark, fontWeight: "800" },
  activeDayText: { color: stitchColors.card },
  timelineRow: { flexDirection: "row", alignItems: "stretch", gap: 8 },
  marker: { width: 28, alignItems: "center", paddingTop: 14, gap: 6 },
  markerText: { width: 24, height: 24, lineHeight: 24, borderRadius: 12, overflow: "hidden", textAlign: "center", color: stitchColors.primaryDark, backgroundColor: stitchColors.mint, fontSize: 12, fontWeight: "800" },
  track: { width: 2, flex: 1, backgroundColor: stitchColors.outline },
  time: { color: stitchColors.primary, fontSize: 13, fontWeight: "800" },
  timelineItem: { flex: 1, minWidth: 0, padding: 16, borderRadius: 20, backgroundColor: stitchColors.card, borderWidth: 1, borderColor: stitchColors.outline, gap: 6 },
  sectionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  sectionTitle: { color: stitchColors.ink, fontSize: 20, fontWeight: "800", letterSpacing: -0.3 },
  commentCard: { padding: 16, borderRadius: 24, backgroundColor: stitchColors.card, gap: 6, shadowColor: "#182044", shadowOpacity: 0.06, shadowRadius: 12, shadowOffset: { width: 0, height: 5 }, elevation: 2 },
  demoSection: { padding: 18, borderRadius: 26, backgroundColor: stitchColors.card, gap: 10, shadowColor: "#182044", shadowOpacity: 0.06, shadowRadius: 12, shadowOffset: { width: 0, height: 5 }, elevation: 2 },
});
