import { Link, type Href } from "expo-router";
import { StyleSheet, View } from "react-native";

import { stitchColors } from "@/features/stitch-preview/PreviewLayout";

type Section = "itinerary" | "budget" | "packing";

const sections: { id: Section; label: string; pathname: "/trip" | "/trip/budget" | "/trip/packing" }[] = [
  { id: "itinerary", label: "Lịch trình", pathname: "/trip" },
  { id: "budget", label: "Chi phí", pathname: "/trip/budget" },
  { id: "packing", label: "Hành lý", pathname: "/trip/packing" },
];

export function TripSectionTabs({ tripId, active }: { tripId: string; active: Section }) {
  return <View style={styles.group}>
    {sections.map(({ id, label, pathname }) => {
      const href: Href = { pathname, params: { tripId } };
      return <Link key={id} href={href} replace accessibilityState={{ selected: id === active }} style={StyleSheet.flatten([styles.link, id === active && styles.selected])}>{label}</Link>;
    })}
  </View>;
}

const styles = StyleSheet.create({
  group: { flexDirection: "row", borderRadius: 24, backgroundColor: stitchColors.high, padding: 4, gap: 4 },
  link: { flex: 1, minHeight: 44, borderRadius: 22, overflow: "hidden", paddingVertical: 12, paddingHorizontal: 6, textAlign: "center", color: stitchColors.primaryDark, fontSize: 13, fontWeight: "800" },
  selected: { backgroundColor: stitchColors.primary, color: stitchColors.card },
});
