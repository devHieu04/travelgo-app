import { Image } from "expo-image";
import type { PropsWithChildren } from "react";
import { StyleSheet, View } from "react-native";

import { stitchColors } from "./PreviewLayout";

const beach = require("../../../assets/images/my-khe-stitch.jpg");

export function ScenicCover({ photo, prominent, children }: PropsWithChildren<{ photo?: boolean; prominent?: boolean }>) {
  return <View style={[local.cover, prominent && local.prominent]}>
    {photo ? <Image source={beach} style={StyleSheet.absoluteFill} contentFit="cover" accessible={false} /> : <>
      <View style={local.outer} />
      <View style={local.inner} />
    </>}
    <View style={[local.caption, photo && local.photoCaption]}>{children}</View>
  </View>;
}

const local = StyleSheet.create({
  cover: { minHeight: 254, justifyContent: "flex-end", overflow: "hidden", backgroundColor: stitchColors.primaryDark, borderRadius: 26 },
  prominent: { minHeight: 306 },
  outer: { position: "absolute", top: -48, right: -32, width: 220, height: 220, borderRadius: 110, backgroundColor: "#00685f" },
  inner: { position: "absolute", top: -44, right: 98, width: 160, height: 160, borderRadius: 80, backgroundColor: "#008378" },
  caption: { padding: 20, gap: 8 },
  photoCaption: { backgroundColor: "rgba(0, 42, 39, 0.80)" },
});
