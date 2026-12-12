import { Image } from "expo-image";
import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";

import { stitchColors } from "@/features/stitch-preview/PreviewLayout";

const myKhe = require("../../../assets/images/my-khe-stitch.jpg");

export function PlaceCover({ id, name, category, imageUrl, rating, estimatedPrice, large, children }: {
  id: string;
  name: string;
  category: string;
  imageUrl?: string | null;
  rating?: number;
  estimatedPrice?: number;
  large?: boolean;
  children?: ReactNode;
}) {
  const source = id === "sample:my-khe" ? myKhe : imageUrl?.startsWith("https://") ? { uri: imageUrl } : null;
  return <View style={[styles.cover, source && styles.photo, large && styles.large]}>
    {source && <Image source={source} style={StyleSheet.absoluteFill} contentFit="cover" accessibilityLabel={`Ảnh ${name}`} />}
    <View style={styles.overlay}>
      <View style={styles.overlayTop}><Text style={styles.category}>{category}</Text>{rating !== undefined && <Text style={styles.rating}>★ {rating}</Text>}</View>
      <View style={styles.overlayBottom}>{estimatedPrice !== undefined && <Text style={styles.price}>{estimatedPrice === 0 ? "Miễn phí" : `${estimatedPrice.toLocaleString("vi-VN")} VND`}</Text>}{children}</View>
    </View>
  </View>;
}

const styles = StyleSheet.create({
  cover: { minHeight: 108, overflow: "hidden", backgroundColor: stitchColors.high },
  photo: { minHeight: 182 },
  large: { minHeight: 226, borderRadius: 22 },
  overlay: { padding: 12, gap: 8 },
  overlayTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 8 },
  overlayBottom: { flexDirection: "row", justifyContent: "flex-end", alignItems: "center", gap: 8, marginTop: 80 },
  category: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 22, overflow: "hidden", backgroundColor: stitchColors.low, color: stitchColors.primaryDark, fontSize: 12, fontWeight: "800" },
  rating: { paddingHorizontal: 9, paddingVertical: 5, borderRadius: 12, overflow: "hidden", backgroundColor: "#ffd166", color: "#543d00", fontSize: 12, fontWeight: "800" },
  price: { paddingHorizontal: 9, paddingVertical: 5, borderRadius: 12, overflow: "hidden", backgroundColor: stitchColors.primary, color: stitchColors.card, fontSize: 12, fontWeight: "800" },
});
