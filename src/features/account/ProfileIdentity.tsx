import type { ReactNode } from "react";
import { Image, StyleSheet, Text, View } from "react-native";

import { previewStyles as styles, stitchColors } from "@/features/stitch-preview/PreviewLayout";
import type { Profile } from "./SessionProvider";

const travelCover = require("../../../assets/images/my-khe-stitch.jpg");

export function ProfileIdentity({ profile, action, editing, demo }: { profile?: Profile; action?: ReactNode; editing?: boolean; demo?: boolean }) {
  const name = profile?.displayName ?? "Khách TravelGo";
  const initials = name.trim().split(/\s+/).slice(-2).map((part) => Array.from(part)[0]).join("").toUpperCase();
  return <View style={[local.identity, editing && local.editIdentity]}>
    {editing && <Image source={travelCover} resizeMode="cover" accessible={false} style={local.cover} />}
    <View style={[local.head, editing && local.editHead]}>
      <View style={local.ring}>
        {profile?.avatarUrl?.startsWith("https://") ? <Image accessibilityLabel={`Ảnh hồ sơ ${name}`} source={{ uri: profile.avatarUrl }} style={local.avatar} /> :
          <View style={[local.avatar, local.initial]}><Text aria-hidden style={local.letter}>{initials}</Text></View>}
      </View>
      <View style={[local.name, editing && local.editName]}>
        <Text accessibilityRole="header" style={styles.title}>{name}</Text>
        <Text style={styles.badge}>{demo ? "Hồ sơ minh họa" : profile ? (profile.phone ? profile.phone.replace(/^\+84/, "0") : "Thành viên TravelGo") : "Chế độ khách"}</Text>
      </View>
    </View>
    {action && <View style={local.action}>{action}</View>}
  </View>;
}

const local = StyleSheet.create({
  identity: { gap: 12, padding: 18, borderRadius: 30, backgroundColor: stitchColors.card, borderWidth: 1, borderColor: stitchColors.outline, overflow: "hidden" },
  editIdentity: { padding: 0 },
  head: { flexDirection: "row", alignItems: "center", gap: 14 },
  editHead: { flexDirection: "column", marginTop: -43, paddingHorizontal: 16, paddingBottom: 18, gap: 7 },
  name: { flex: 1, alignItems: "flex-start", gap: 6 },
  editName: { alignItems: "center" },
  cover: { width: "100%", height: 110, backgroundColor: stitchColors.mint },
  ring: { padding: 4, borderRadius: 38, backgroundColor: stitchColors.mint, borderColor: stitchColors.card, borderWidth: 2 },
  avatar: { width: 68, height: 68, borderRadius: 34 },
  initial: { backgroundColor: stitchColors.primary, alignItems: "center", justifyContent: "center" },
  letter: { color: stitchColors.card, fontSize: 24, fontWeight: "800" },
  action: { alignItems: "flex-end" },
});
