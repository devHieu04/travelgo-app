import { Image } from "expo-image";
import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";

import { stitchColors } from "@/features/stitch-preview/PreviewLayout";

const myKhe = require("../../../assets/images/my-khe-stitch.jpg");

export function PlaceCover({ id, name, category, imageUrl, large, children }: {
  id: string;
  name: string;
  category: string;
  imageUrl?: string | null;
  large?: boolean;
  children?: ReactNode;
}) {
  const source = id === "sample:my-khe" ? myKhe : imageUrl?.startsWith("https://") ? { uri: imageUrl } : null;
  return <View style={[styles.cover, source && styles.photo, large && styles.large]}>
    {source && <Image source={source} style={StyleSheet.absoluteFill} contentFit="cover" accessibilityLabel={`Ảnh ${name}`} />}
    <View style={styles.overlay}>
      <Text style={styles.category}>{category}</Text>
      {children}
    </View>
  </View>;
}

const styles = StyleSheet.create({
  cover: { minHeight: 108, overflow: "hidden", backgroundColor: stitchColors.high },
  photo: { minHeight: 182 },
  large: { minHeight: 226, borderRadius: 22 },
  overlay: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", padding: 12, gap: 8 },
  category: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 22, overflow: "hidden", backgroundColor: stitchColors.low, color: stitchColors.primaryDark, fontSize: 12, fontWeight: "800" },
});
