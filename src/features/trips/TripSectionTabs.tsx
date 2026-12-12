import { router, type Href } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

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
      return <Pressable
        key={id}
        accessibilityRole="tab"
        accessibilityLabel={label}
        accessibilityState={{ selected: id === active }}
        onPress={() => router.replace(href)}
        style={StyleSheet.flatten([styles.link, id === active && styles.selected])}
      >
        <Text style={StyleSheet.flatten([styles.label, id === active && styles.selectedLabel])}>{label}</Text>
      </Pressable>;
    })}
  </View>;
}

const styles = StyleSheet.create({
  group: { flexDirection: "row", borderRadius: 24, backgroundColor: stitchColors.high, padding: 4, gap: 4 },
  link: { flex: 1, minHeight: 44, borderRadius: 22, overflow: "hidden", paddingVertical: 12, paddingHorizontal: 6, alignItems: "center", justifyContent: "center" },
  label: { color: stitchColors.primaryDark, fontSize: 13, fontWeight: "800", textAlign: "center" },
  selected: { backgroundColor: stitchColors.primary },
  selectedLabel: { color: stitchColors.card },
});
