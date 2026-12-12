import { router, type Href } from "expo-router";
import type { PropsWithChildren, ReactNode } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type PageProps = PropsWithChildren<{
  title: string;
  subtitle: string;
  backHref: Href;
  backLabel: string;
  dismissBack?: boolean;
  onBack?: () => void;
  notice?: string;
  presentation?: "auth" | "sheet" | "payment" | "bottomSheet";
  /** Màn gốc của một tab: không có nút quay lại. */
  root?: boolean;
  hero?: ReactNode;
}>;

export const stitchColors = {
  surface: "#faf8ff", card: "#ffffff", low: "#f2f3ff", high: "#e2e7ff", ink: "#131b2e", muted: "#3d4947",
  primary: "#00685f", primaryDark: "#004c46", mint: "#cefbf3", outline: "#e3e7f4", error: "#93000a",
  errorSurface: "#ffdad6", amber: "#653e00", amberSurface: "#ffddb8",
};

type TabRoute = "index" | "trips" | "places" | "favorites" | "account";
const tabMeta: Record<TabRoute, { title: string; icon: string }> = {
  index: { title: "Tổng quan", icon: "⌂" },
  trips: { title: "Chuyến đi", icon: "▦" },
  places: { title: "Địa điểm", icon: "⌖" },
  favorites: { title: "Yêu thích", icon: "♡" },
  account: { title: "Tài khoản", icon: "◉" },
};

/** Thanh tab dưới theo Stitch, dùng làm `tabBar` của <Tabs> trong (tabs)/_layout. */
export function StitchTabBar({ state, navigateToTab }: { state: { index: number; routes: { key: string; name: string }[] }; navigateToTab: (routeKey: string) => void }) {
  return <SafeAreaView edges={["bottom"]} style={previewStyles.tabBar} accessibilityRole="tablist">
    <View style={previewStyles.tabRow}>
      {state.routes.map((route, index) => {
        const meta = tabMeta[route.name as TabRoute];
        if (!meta) return null;
        const selected = state.index === index;
        return <Pressable
          key={route.key}
          accessibilityRole="tab"
          accessibilityLabel={meta.title}
          accessibilityState={{ selected }}
          onPress={() => { if (!selected) navigateToTab(route.key); }}
          style={StyleSheet.flatten([previewStyles.tab, selected && previewStyles.selectedTab])}
        >
          <Text aria-hidden style={previewStyles.tabIcon}>{meta.icon}</Text>
          <Text numberOfLines={2} style={[previewStyles.tabText, selected && previewStyles.selectedTabText]}>{meta.title}</Text>
        </Pressable>;
      })}
    </View>
  </SafeAreaView>;
}

export function PreviewLayout({ title, subtitle, backHref, backLabel, dismissBack, onBack, notice, presentation, root, hero, children }: PageProps) {
  const bottomSheet = presentation === "bottomSheet";
  const goBack = () => {
    onBack?.();
    if (dismissBack) router.dismissTo(backHref);
    // Quay lại màn trước trong lịch sử; mở thẳng (deep link) thì về backHref.
    else if (router.canGoBack()) router.back();
    else router.replace(backHref);
  };
  return (
    <SafeAreaView style={previewStyles.screen}>
      <View style={previewStyles.topBar}>
        <View style={previewStyles.header}>
          {root ? <View style={previewStyles.back} /> : <Pressable
            accessibilityRole="button"
            accessibilityLabel={backLabel}
            onPress={goBack}
            style={previewStyles.back}
          >
            <Text style={previewStyles.backGlyph}>‹</Text>
          </Pressable>}
          <Text accessibilityRole="header" numberOfLines={2} style={previewStyles.headerTitle}>{title}</Text>
          <Pressable accessibilityRole="link" accessibilityLabel="Tài khoản" onPress={() => router.navigate("/account")}>
            <Text style={previewStyles.accountMark}>●</Text>
          </Pressable>
        </View>
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" style={bottomSheet && previewStyles.sheetBackdrop} contentContainerStyle={[previewStyles.page, presentation === "auth" && previewStyles.authPage, bottomSheet && previewStyles.bottomSheetPage]}>
        {hero ?? (!bottomSheet && <View style={[previewStyles.intro, (presentation === "auth" || presentation === "payment") && previewStyles.centerIntro]}>
          {notice && <Text style={previewStyles.badge}>{notice}</Text>}
          {presentation === "auth" && <Text style={previewStyles.wordmark}>TravelGo</Text>}
          <Text style={previewStyles.caption}>{subtitle}</Text>
        </View>)}
        <View style={[presentation === "sheet" || bottomSheet ? previewStyles.sheet : previewStyles.body, bottomSheet && previewStyles.bottomSheet]}>
          {(presentation === "sheet" || bottomSheet) && <View style={previewStyles.handle} />}
          {bottomSheet && <View style={previewStyles.sheetHeader}>
            <View style={previewStyles.sheetHeading}>
              <Text accessibilityRole="header" style={previewStyles.title}>{title}</Text>
              <Text style={previewStyles.caption}>{subtitle}</Text>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="Đóng bảng" onPress={goBack}>
              <Text style={previewStyles.sheetClose}>×</Text>
            </Pressable>
          </View>}
          {children}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export function PreviewButton({ label, onPress, secondary, disabled, selected }: { label: string; onPress: () => void; secondary?: boolean; disabled?: boolean; /** Nút dùng như lựa chọn bật/tắt. */ selected?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={disabled} accessibilityState={{ disabled, ...(selected !== undefined && { selected, checked: selected }) }} aria-pressed={selected} onPress={onPress} style={[previewStyles.button, secondary && previewStyles.secondary, disabled && previewStyles.disabled]}>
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
  back: { minWidth: 44, minHeight: 44, alignItems: "center", justifyContent: "center" },
  backGlyph: { color: stitchColors.primary, fontSize: 32, lineHeight: 42, textAlign: "center" },
  accountMark: { color: stitchColors.primary, backgroundColor: stitchColors.mint, overflow: "hidden", borderRadius: 22, textAlign: "center", minWidth: 44, minHeight: 44, lineHeight: 44 },
  body: { gap: 16 },
  sheet: { gap: 16, backgroundColor: stitchColors.card, borderRadius: 28, padding: 16, borderWidth: 1, borderColor: stitchColors.outline },
  sheetBackdrop: { backgroundColor: "#a6a8b4" },
  bottomSheetPage: { flexGrow: 1, justifyContent: "flex-end", paddingHorizontal: 0, paddingTop: 96, paddingBottom: 0 },
  bottomSheet: { borderBottomLeftRadius: 0, borderBottomRightRadius: 0, paddingHorizontal: 20, paddingBottom: 24 },
  sheetHeader: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  sheetHeading: { flex: 1, gap: 4 },
  sheetClose: { minWidth: 44, minHeight: 44, lineHeight: 44, textAlign: "center", fontSize: 26, color: stitchColors.ink, backgroundColor: stitchColors.high, borderRadius: 22, overflow: "hidden" },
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
  tabText: { color: stitchColors.muted, fontSize: 11, lineHeight: 14, textAlign: "center" },
  tabIcon: { color: stitchColors.primary, fontSize: 20, lineHeight: 24, fontWeight: "700" },
  selectedTabText: { color: stitchColors.primaryDark, fontWeight: "800" },
});
