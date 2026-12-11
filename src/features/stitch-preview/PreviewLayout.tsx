import { Link, type Href } from "expo-router";
import type { PropsWithChildren, ReactNode } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type PageProps = PropsWithChildren<{
  title: string;
  subtitle: string;
  backHref: Href;
  backLabel: string;
  notice?: string;
  presentation?: "auth" | "sheet" | "payment";
  tab?: StitchTab;
  tripId?: string;
  hero?: ReactNode;
}>;

export const stitchColors = {
  surface: "#faf8ff", card: "#ffffff", low: "#f2f3ff", high: "#e2e7ff", ink: "#131b2e", muted: "#3d4947",
  primary: "#00685f", primaryDark: "#004c46", mint: "#cefbf3", outline: "#e3e7f4", error: "#93000a",
  errorSurface: "#ffdad6", amber: "#653e00", amberSurface: "#ffddb8",
};

type StitchTab = "home" | "trip" | "budget" | "places" | "favorites" | "account";

export function StitchTabs({ active, tripId }: { active: StitchTab; tripId?: string }) {
  const trips: Href = tripId ? { pathname: "/trip", params: { tripId } } : "/trip";
  const third: { id: StitchTab; title: string; icon: string; href: Href } = tripId
    ? { id: "budget", title: "Chi phí", icon: "▤", href: { pathname: "/trip/budget", params: { tripId } } }
    : { id: "favorites", title: "Yêu thích", icon: "♡", href: "/favorites" };
  const tabs: { id: StitchTab; title: string; icon: string; href: Href }[] = [
    { id: "home", title: "Tổng quan", icon: "⌂", href: "/" },
    { id: "trip", title: "Lịch trình", icon: "▦", href: trips },
    third,
    { id: "places", title: "Địa điểm", icon: "⌖", href: "/places" },
    { id: "account", title: "Tài khoản", icon: "◉", href: "/account" },
  ];
  return <View style={previewStyles.tabBar} accessibilityRole="navigation">
    <View style={previewStyles.tabRow}>
      {tabs.map(({ id, title, icon, href }) => <Link key={id} href={href} replace asChild>
        <Pressable accessibilityRole="link" accessibilityLabel={title} accessibilityState={{ selected: active === id }} style={StyleSheet.flatten([previewStyles.tab, active === id && previewStyles.selectedTab])}>
          <Text aria-hidden style={previewStyles.tabIcon}>{icon}</Text>
          <Text style={[previewStyles.tabText, active === id && previewStyles.selectedTabText]}>{title}</Text>
        </Pressable>
      </Link>)}
    </View>
  </View>;
}

export function PreviewLayout({ title, subtitle, backHref, backLabel, notice, presentation, tab, tripId, hero, children }: PageProps) {
  return (
    <SafeAreaView style={previewStyles.screen}>
      <View style={previewStyles.topBar}>
        <View style={previewStyles.header}>
          <Link href={backHref} accessibilityLabel={backLabel} style={previewStyles.back}>‹</Link>
          <Text accessibilityRole="header" numberOfLines={2} style={previewStyles.headerTitle}>{title}</Text>
          <Link href="/account" accessibilityLabel="Tài khoản" style={previewStyles.accountMark}>●</Link>
        </View>
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[previewStyles.page, presentation === "auth" && previewStyles.authPage]}>
        {hero ?? <View style={[previewStyles.intro, (presentation === "auth" || presentation === "payment") && previewStyles.centerIntro]}>
          {notice && <Text style={previewStyles.badge}>{notice}</Text>}
          {presentation === "auth" && <Text style={previewStyles.wordmark}>TravelGo</Text>}
          <Text style={previewStyles.caption}>{subtitle}</Text>
        </View>}
        <View style={presentation === "sheet" ? previewStyles.sheet : previewStyles.body}>
          {presentation === "sheet" && <View style={previewStyles.handle} />}
          {children}
        </View>
      </ScrollView>
      {tab && <StitchTabs active={tab} tripId={tripId} />}
    </SafeAreaView>
  );
}

export function PreviewButton({ label, onPress, secondary, disabled }: { label: string; onPress: () => void; secondary?: boolean; disabled?: boolean }) {
  return (
    <Pressable accessibilityRole="button" disabled={disabled} accessibilityState={{ disabled }} onPress={onPress} style={[previewStyles.button, secondary && previewStyles.secondary, disabled && previewStyles.disabled]}>
      <Text style={[previewStyles.buttonLabel, secondary && previewStyles.secondaryLabel]}>{label}</Text>
    </Pressable>
  );
}

export const previewStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: stitchColors.surface },
  topBar: { backgroundColor: stitchColors.card, borderBottomColor: stitchColors.outline, borderBottomWidth: StyleSheet.hairlineWidth },
  page: { width: "100%", maxWidth: 680, alignSelf: "center", padding: 20, paddingBottom: 30, gap: 18 },
  authPage: { maxWidth: 600, paddingHorizontal: 18, paddingTop: 28 },
  header: { width: "100%", maxWidth: 680, alignSelf: "center", flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8, paddingHorizontal: 16, minHeight: 58 },
  headerTitle: { flex: 1, color: stitchColors.ink, textAlign: "center", fontWeight: "800", fontSize: 16 },
  back: { color: stitchColors.primary, fontSize: 32, minWidth: 44, minHeight: 44, textAlign: "center", lineHeight: 42 },
  accountMark: { color: stitchColors.primary, backgroundColor: stitchColors.mint, overflow: "hidden", borderRadius: 22, textAlign: "center", minWidth: 44, minHeight: 44, lineHeight: 44 },
  body: { gap: 16 },
  sheet: { gap: 16, backgroundColor: stitchColors.card, borderRadius: 28, padding: 16, borderWidth: 1, borderColor: stitchColors.outline },
  handle: { width: 36, height: 4, borderRadius: 2, backgroundColor: stitchColors.high, alignSelf: "center" },
  wordmark: { color: stitchColors.primary, fontSize: 32, fontWeight: "800", letterSpacing: -1 },
  intro: { alignItems: "flex-start", gap: 10, paddingVertical: 4 },
  centerIntro: { alignItems: "center", paddingBottom: 8 },
  badge: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 24, overflow: "hidden", backgroundColor: stitchColors.mint, color: stitchColors.primaryDark, fontSize: 12, fontWeight: "800" },
  title: { color: stitchColors.ink, fontSize: 29, fontWeight: "800", letterSpacing: -0.7 },
  caption: { color: stitchColors.muted, fontSize: 14, lineHeight: 21 },
  card: { gap: 14, padding: 24, borderRadius: 28, backgroundColor: stitchColors.card, borderColor: "transparent", borderWidth: 1, shadowColor: "#182044", shadowOpacity: 0.08, shadowRadius: 18, shadowOffset: { width: 0, height: 8 }, elevation: 3 },
  row: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 12 },
  text: { color: stitchColors.ink, fontSize: 15, lineHeight: 22 },
  detail: { color: stitchColors.muted, fontSize: 13, lineHeight: 19 },
  link: { color: stitchColors.primary, fontSize: 14, fontWeight: "700", paddingVertical: 12, minHeight: 44 },
  field: { gap: 6 },
  label: { color: stitchColors.ink, fontSize: 16, fontWeight: "700" },
  input: { minHeight: 56, paddingHorizontal: 18, paddingVertical: 12, backgroundColor: "#f0f1ff", borderWidth: 0, borderRadius: 28, fontSize: 16, color: stitchColors.ink },
  button: { justifyContent: "center", alignItems: "center", minHeight: 52, borderRadius: 28, backgroundColor: stitchColors.primary, paddingHorizontal: 18, paddingVertical: 13, shadowColor: stitchColors.primary, shadowOpacity: 0.18, shadowRadius: 10, shadowOffset: { width: 0, height: 5 }, elevation: 2 },
  buttonLabel: { color: "white", fontWeight: "700", fontSize: 16, textAlign: "center" },
  secondary: { backgroundColor: stitchColors.high },
  secondaryLabel: { color: stitchColors.primaryDark },
  disabled: { opacity: 0.65 },
  error: { color: stitchColors.error, fontSize: 14, lineHeight: 21 },
  success: { color: stitchColors.primaryDark, fontSize: 14, fontWeight: "700", lineHeight: 21 },
  successBanner: { backgroundColor: stitchColors.mint, borderRadius: 16, padding: 14 },
  errorBanner: { backgroundColor: stitchColors.errorSurface, borderRadius: 16, padding: 14 },
  tabBar: { backgroundColor: stitchColors.card, borderTopColor: stitchColors.outline, borderTopWidth: StyleSheet.hairlineWidth },
  tabRow: { width: "100%", maxWidth: 680, alignSelf: "center", flexDirection: "row", paddingHorizontal: 4, paddingVertical: 5 },
  tab: { flex: 1, minHeight: 50, alignItems: "center", justifyContent: "center", paddingHorizontal: 2, borderRadius: 16 },
  selectedTab: { backgroundColor: stitchColors.mint },
  tabText: { color: stitchColors.muted, fontSize: 11, textAlign: "center" },
  tabIcon: { color: stitchColors.primary, fontSize: 20, lineHeight: 24, fontWeight: "700" },
  selectedTabText: { color: stitchColors.primaryDark, fontWeight: "800" },
});
