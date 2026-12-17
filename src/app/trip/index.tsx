import {saveOffline} from "@/features/trips/offline";
import {OpenMap} from "@/features/places/OpenMap";
import { useFocusEffect, useLocalSearchParams, useRouter, type Href } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { useSession } from "@/features/account/SessionProvider";
import { listDestinations } from "@/features/places/catalogueApi";
import { PreviewButton, PreviewLayout, previewStyles as styles, stitchColors } from "@/features/stitch-preview/PreviewLayout";
import { ScenicCover } from "@/features/stitch-preview/ScenicCover";
import { InternalLink } from "@/features/stitch-preview/InternalLink";
import { EditItineraryItem } from "@/features/trips/EditItineraryItem";
import { ItemFeedback } from "@/features/trips/ItemFeedback";
import { TripList } from "@/features/trips/TripList";
import { AddActivity } from "@/features/trips/AddActivity";
import { HolidayAdvisories } from "@/features/trips/HolidayAdvisories";
import { TripSnapshot } from "@/features/trips/TripSnapshot";
import { TripSources } from "@/features/trips/TripSources";
import { TripSectionTabs } from "@/features/trips/TripSectionTabs";
import { demoTrip, useTripData } from "@/features/trips/useTripData";
import { formatVnd, type ItineraryItem, type TripDetail } from "@/features/trips/tripTypes";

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
  const { authenticated, tripRequest, pendingInvite, setPendingInvite } = useSession();
  const [state, setState] = useState<{ source: typeof tripRequest; id: string; trip?: TripDetail; error?: string }>();
  const [notice, setNotice] = useState<string>();
  const [actionError, setActionError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [day, setDay] = useState(1);
  const [editingItem, setEditingItem] = useState<string>();
  const itinerary = useTripData<ItineraryItem[]>(tripId, "/itinerary");

  useEffect(() => {
    if (!received) return;
    // Link cũ dạng /trip?invite=…: chuyển sang màn xem trước lời mời.
    router.replace({ pathname: "/invite/[token]", params: { token: received } });
  }, [received, router]);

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
  const {cacheId}=useSession();
  const activeDay = trip && day > trip.daysCount ? 1 : day;
  const dayItems = itinerary.data?.filter(({ dayIndex }) => dayIndex === activeDay);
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

  return <PreviewLayout title={trip ? "Lịch trình" : "Chuyến đi"} subtitle="Chuyến đi và lời mời của bạn"
    backHref={backHref} backLabel={backLabel} dismissBack={choosingPlace || demoMode} onBack={pendingInvite ? () => setPendingInvite(null) : undefined} notice={authenticated ? undefined : "Chế độ khách"}
    hero={trip && <TripHero trip={trip} />}>
    {trip && <TripSectionTabs tripId={trip.id} active="itinerary" />}
    {trip && !demoMode && <View style={local.tripActions}>
      <InternalLink href={{ pathname: "/trip/members", params: { tripId: trip.id } }} style={styles.link}>Thành viên ({trip.members.length}) ›</InternalLink>
      {!demoMode && <InternalLink href={{pathname:"/trip/experience",params:{tripId:trip.id}}} style={styles.link}>Nhật ký và vị trí ›</InternalLink>}
      {!demoMode&&cacheId&&itinerary.data&&!itinerary.error&&!current?.error&&<PreviewButton secondary label="Lưu lịch ngoại tuyến" onPress={()=>{try{saveOffline(cacheId,trip,itinerary.data!);setNotice("Đã lưu lịch 24 giờ. Xem trong Chuyến đi › Lịch ngoại tuyến.")}catch{setNotice("Không lưu được trên thiết bị này.")}}}/>}
      {!demoMode && <InternalLink href={{pathname:"/trip/polls",params:{tripId:trip.id}}} style={styles.link}>Đề xuất và bình chọn ›</InternalLink>}
      {trip.membershipRole === "owner" && <InternalLink href={{ pathname: "/trip/edit", params: { tripId: trip.id } }} style={styles.link}>Sửa chuyến ›</InternalLink>}
      {trip.status !== "planning" && <Text style={styles.badge}>{trip.status === "finalized" ? "Đã chốt lịch trình" : "Đã huỷ"}</Text>}
    </View>}
    {notice && <View style={styles.successBanner}>
      <Text accessibilityRole="alert" style={styles.success}>{notice}</Text>
      <Text accessibilityRole="button" style={styles.link} onPress={() => setNotice(undefined)}>Đóng thông báo</Text>
    </View>}
    {!authenticated && !demoMode && <View style={styles.card}>
      <Text style={styles.text}>Đăng nhập để mở chuyến đi.</Text>
      {<InternalLink href={{ pathname: "/account/sign-in", params: { next: "trip", ...(tripId && { tripId }), ...placeParams } }} style={styles.link}>Mở đăng nhập</InternalLink>}
    </View>}
    {authenticated && !demoMode && pendingInvite && !tripId && <View style={styles.card}>
      <Text style={styles.label}>Bạn có một lời mời đang chờ</Text>
      <PreviewButton label="Mở lời mời" onPress={() => router.push({ pathname: "/invite/[token]", params: { token: pendingInvite } })} />
      <PreviewButton label="Bỏ qua lời mời" secondary onPress={() => setPendingInvite(null)} />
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
      {placeId && !demoMode && trip.membershipRole !== "member" && trip.status === "planning" && <PreviewButton label={`Thêm vào ngày ${activeDay}`} disabled={busy} onPress={() => void act(async () => {
        await tripRequest(`/trips/${trip.id}/itinerary`, "POST", { dayIndex: activeDay, placeId });
        setNotice(`Đã thêm địa điểm vào ngày ${activeDay}.`);
        router.setParams({ placeId: undefined, fromPlace: undefined });
        await itinerary.reload();
      })} />}
      {choosingPlace && (trip.membershipRole === "member" || trip.status !== "planning") && <Text accessibilityRole="alert" style={styles.error}>Chủ chuyến và biên tập viên có thể thêm địa điểm vào chuyến đang lên kế hoạch.</Text>}
      {itinerary.loading && <Text style={styles.text}>Đang tải lịch trình…</Text>}
      {itinerary.error && <><Text accessibilityRole="alert" style={styles.error}>{itinerary.error}</Text><PreviewButton label="Thử tải lại lịch trình" secondary onPress={() => void itinerary.reload()} /></>}
      <OpenMap key={activeDay} points={(dayItems??[]).flatMap(i=>i.latitude!=null&&i.longitude!=null?[{title:i.title,latitude:i.latitude,longitude:i.longitude}]:[])}/>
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
          {!demoMode && trip.membershipRole !== "member" && trip.status === "planning" && (editingItem === item.id ?
          <EditItineraryItem tripId={trip.id} item={item} daysCount={trip.daysCount} onCancel={() => setEditingItem(undefined)} onSaved={async (savedDay) => {
            setEditingItem(undefined);
            setDay(savedDay);
            setNotice("Đã cập nhật hoạt động.");
            await itinerary.reload();
          }} /> : <View style={styles.row}>
            <PreviewButton label={`Sửa hoạt động ${item.title}`} secondary onPress={() => setEditingItem(item.id)} />
            {index > 0 && <Text accessibilityRole="button" accessibilityLabel={`Đưa ${item.title} lên trước`} style={local.move} onPress={() => void act(async () => { await tripRequest(`/trips/${trip.id}/itinerary/${item.id}`, "PATCH", { position: index - 1 }); await itinerary.reload(); })}>↑</Text>}
            {index < dayItems.length - 1 && <Text accessibilityRole="button" accessibilityLabel={`Đưa ${item.title} xuống sau`} style={local.move} onPress={() => void act(async () => { await tripRequest(`/trips/${trip.id}/itinerary/${item.id}`, "PATCH", { position: index + 1 }); await itinerary.reload(); })}>↓</Text>}
          </View>)}
          {!demoMode && <ItemFeedback tripId={trip.id} itemId={item.id} canWrite={trip.status === "planning"} />}
        </View>
      </View>)}
      {!itinerary.error && dayItems?.length === 0 && <View style={styles.card}><Text style={styles.detail}>Ngày này chưa có hoạt động.</Text></View>}
      {!demoMode && trip.membershipRole !== "member" && trip.status === "planning" && !placeId && <AddActivity tripId={trip.id} dayIndex={activeDay} onAdded={async () => { setNotice("Đã thêm hoạt động."); await itinerary.reload(); }} />}
    </View>}
    {trip && <View style={styles.card}>
      <Text accessibilityRole="header" style={local.sectionTitle}>Thành viên</Text>
      {trip.members.map((member) => <View key={member.id} style={local.member}>
        <View style={local.memberHead}>
          <View style={local.memberAvatar}><Text aria-hidden style={local.avatarText}>{initials(member.displayName)}</Text></View>
          <View style={local.memberName}>
            <Text style={styles.label}>{member.displayName}</Text>
            <Text style={styles.detail}>{member.role === "owner" ? "Chủ chuyến" : member.role==="editor"?"Biên tập viên": !member.joined ? "Chưa nhận lời mời" : "Thành viên"}</Text>
          </View>
        </View>
      </View>)}
      {!demoMode && <PreviewButton label={trip.membershipRole === "owner" ? "Mời bạn và quản lý thành viên" : "Xem thành viên"} secondary onPress={() => router.push({ pathname: "/trip/members", params: { tripId: trip.id } })} />}
    </View>}
    {trip && !demoMode && <TripSnapshot trip={trip} />}
    {trip && !demoMode && <HolidayAdvisories tripId={trip.id} />}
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
  move: { minWidth: 44, minHeight: 44, textAlign: "center", lineHeight: 44, fontSize: 20, fontWeight: "800", color: stitchColors.primaryDark, backgroundColor: stitchColors.high, borderRadius: 22, overflow: "hidden" },
  tripActions: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", columnGap: 18 },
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
