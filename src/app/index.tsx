import { Link } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { testSignInEnabled } from "@/features/account/testAuthApi";
import { useTestProfile } from "@/features/account/useTestProfile";
import { useTestSession } from "@/features/account/TestSessionProvider";
import { previewStyles as styles, StitchTabs, stitchColors } from "@/features/stitch-preview/PreviewLayout";
import { ScenicCover } from "@/features/stitch-preview/ScenicCover";
import { TripList } from "@/features/trips/TripList";

export default function Index() {
  const { authenticated } = useTestSession();
  const { value: profile } = useTestProfile();

  const discovery = <ScenicCover photo prominent={!authenticated}>
    <Text style={local.spot}>Bãi biển Mỹ Khê · Đà Nẵng</Text>
    <Text accessibilityRole="header" style={local.headline}>{authenticated ? "Gợi ý cho chuyến đi tiếp theo" : "Lên kế hoạch cho chuyến đi cùng nhau"}</Text>
    <Link href="/places" style={local.explore}>Khám phá địa điểm →</Link>
  </ScenicCover>;

  return <SafeAreaView style={styles.screen}>
    <View style={styles.topBar}>
      <View style={local.header}>
        <Text accessibilityRole="header" style={local.brand}>TravelGo</Text>
        <Link href={!authenticated && testSignInEnabled ? { pathname: "/account/sign-in", params: { authFrom: "home" } } : "/account"} style={local.profile}>{!authenticated && testSignInEnabled ? "Đăng nhập" : "Tài khoản"}</Link>
      </View>
    </View>
    <ScrollView contentContainerStyle={styles.page}>
      {authenticated ? <>
        <View style={local.welcome}>
          <Text accessibilityRole="header" style={styles.title}>{profile ? `Chào ${profile.displayName}!` : "Tổng quan chuyến đi"}</Text>
          <Text style={styles.caption}>Mở lịch trình hoặc tiếp tục theo dõi chi phí và hành lý của nhóm.</Text>
        </View>
        <TripList title="Chuyến đi của bạn" showActions fromHome />
        {discovery}
      </> : <>
        {discovery}
        <View style={[styles.card, local.example]}>
          <Text accessibilityRole="header" style={styles.label}>Chuyến đi mẫu · Đà Nẵng 3N2Đ</Text>
          <Text style={styles.detail}>Thử lên lịch, xem sổ chi và danh sách hành lý của nhóm.</Text>
          <Link href={{ pathname: "/trip", params: { tripId: "demo" } }} style={styles.link}>Xem lịch trình mẫu →</Link>
        </View>
      </>}
      <View style={local.saved}>
        <View style={local.savedIcon}><Text aria-hidden style={local.savedSymbol}>♡</Text></View>
        <View style={local.savedText}>
          <Text accessibilityRole="header" style={styles.label}>Địa điểm đã lưu</Text>
          <Text style={styles.detail}>Xem lại các địa điểm yêu thích trên thiết bị.</Text>
        </View>
        <Link href="/favorites" accessibilityLabel="Mở địa điểm đã lưu" style={styles.link}>Mở <Text aria-hidden>›</Text></Link>
      </View>
    </ScrollView>
    <StitchTabs active="home" />
  </SafeAreaView>;
}

const local = StyleSheet.create({
  header: { width: "100%", maxWidth: 680, alignSelf: "center", minHeight: 60, paddingHorizontal: 20, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  brand: { color: stitchColors.primary, fontWeight: "800", fontSize: 24, letterSpacing: -0.7 },
  profile: { color: stitchColors.primaryDark, fontSize: 13, fontWeight: "800", paddingVertical: 12, paddingHorizontal: 14, backgroundColor: stitchColors.mint, borderRadius: 20, overflow: "hidden" },
  spot: { color: stitchColors.mint, fontSize: 13, fontWeight: "800" },
  headline: { color: stitchColors.card, fontSize: 29, lineHeight: 35, fontWeight: "800", letterSpacing: -0.6 },
  explore: { alignSelf: "flex-start", color: stitchColors.card, fontSize: 15, fontWeight: "800", paddingVertical: 12 },
  example: { gap: 6, padding: 18 },
  welcome: { gap: 6, paddingVertical: 4 },
  saved: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderRadius: 20, backgroundColor: stitchColors.low },
  savedIcon: { width: 42, height: 42, alignItems: "center", justifyContent: "center", borderRadius: 21, backgroundColor: stitchColors.mint },
  savedSymbol: { color: stitchColors.primaryDark, fontSize: 25, fontWeight: "800" },
  savedText: { flex: 1, minWidth: 0, gap: 4 },
});
