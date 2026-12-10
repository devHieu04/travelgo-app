import { Link, type Href } from "expo-router";
import type { PropsWithChildren } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type PageProps = PropsWithChildren<{
  title: string;
  subtitle: string;
  backHref: Href;
  backLabel: string;
  notice?: string;
}>;

export function PreviewLayout({ title, subtitle, backHref, backLabel, notice = "Minh họa", children }: PageProps) {
  return (
    <SafeAreaView style={previewStyles.screen}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={previewStyles.page}>
        <View style={previewStyles.header}>
          <Link href={backHref} style={previewStyles.link}>{backLabel}</Link>
          <Text style={previewStyles.wordmark}>TravelGo</Text>
        </View>
        <View style={previewStyles.intro}>
          <Text style={previewStyles.badge}>{notice}</Text>
          <Text accessibilityRole="header" style={previewStyles.title}>{title}</Text>
          <Text style={previewStyles.caption}>{subtitle}</Text>
        </View>
        {children}
      </ScrollView>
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
  screen: { flex: 1, backgroundColor: "#f7f6fd" },
  page: { width: "100%", maxWidth: 610, alignSelf: "center", padding: 20, paddingBottom: 36, gap: 18 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 16 },
  wordmark: { color: "#006259", fontSize: 22, fontWeight: "800" },
  intro: { alignItems: "center", gap: 10, paddingVertical: 7 },
  badge: { paddingHorizontal: 14, paddingVertical: 5, borderRadius: 16, overflow: "hidden", backgroundColor: "#c9f3ef", color: "#005852", fontWeight: "700" },
  title: { color: "#101629", fontSize: 29, fontWeight: "800", textAlign: "center" },
  caption: { color: "#344744", fontSize: 16, textAlign: "center" },
  card: { gap: 14, padding: 18, borderRadius: 22, backgroundColor: "white", borderColor: "#e8e8f3", borderWidth: 1 },
  row: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 12 },
  text: { color: "#263a37", fontSize: 16 },
  detail: { color: "#4c605c", fontSize: 14 },
  link: { color: "#006259", fontSize: 16, fontWeight: "700", paddingVertical: 12, minHeight: 44 },
  field: { gap: 6 },
  label: { color: "#101629", fontSize: 16, fontWeight: "700" },
  input: { minHeight: 48, paddingHorizontal: 14, paddingVertical: 10, backgroundColor: "#eff0fa", borderWidth: 1, borderColor: "#d4d8e9", borderRadius: 14, fontSize: 16, color: "#101629" },
  button: { justifyContent: "center", alignItems: "center", minHeight: 48, borderRadius: 20, backgroundColor: "#006259", paddingHorizontal: 16, paddingVertical: 12 },
  buttonLabel: { color: "white", fontWeight: "700", fontSize: 16, textAlign: "center" },
  secondary: { backgroundColor: "#e5e8fc" },
  secondaryLabel: { color: "#005852" },
  disabled: { opacity: 0.65 },
  error: { color: "#942d28", fontSize: 15 },
  success: { color: "#006259", fontSize: 16, fontWeight: "700" },
});
