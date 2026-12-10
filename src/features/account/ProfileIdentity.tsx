import { Image, StyleSheet, Text, View } from "react-native";

import { previewStyles as styles, stitchColors } from "@/features/stitch-preview/PreviewLayout";
import type { TestProfile } from "./testAuthApi";

export function ProfileIdentity({ profile }: { profile?: TestProfile }) {
  const name = profile?.displayName ?? "Khách TravelGo";
  return <View style={local.identity}>
    {profile?.avatarUrl?.startsWith("https://") ? <Image accessibilityLabel={`Ảnh hồ sơ ${name}`} source={{ uri: profile.avatarUrl }} style={local.avatar} /> :
      <View style={[local.avatar, local.initial]}><Text aria-hidden style={local.letter}>{Array.from(name)[0]}</Text></View>}
    <View style={local.name}>
      <Text accessibilityRole="header" style={styles.title}>{name}</Text>
      <Text style={styles.badge}>{profile ? "Tài khoản thử nghiệm" : "Chế độ khách"}</Text>
    </View>
  </View>;
}

const local = StyleSheet.create({
  identity: { flexDirection: "row", alignItems: "center", gap: 14, padding: 18, borderRadius: 24, backgroundColor: stitchColors.low },
  name: { flex: 1, alignItems: "flex-start", gap: 6 },
  avatar: { width: 66, height: 66, borderRadius: 33 },
  initial: { backgroundColor: stitchColors.primary, alignItems: "center", justifyContent: "center" },
  letter: { color: stitchColors.card, fontSize: 26, fontWeight: "800" },
});
