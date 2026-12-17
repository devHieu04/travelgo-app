import { useState } from "react";
import { Linking, Text, View } from "react-native";
import {
  PreviewButton,
  previewStyles as s,
} from "@/features/stitch-preview/PreviewLayout";
import MapFrame from "./MapFrame";
export type Point = { latitude: number; longitude: number; title: string };
export function mapLink(p: Point) {
  return (
    "https://www.openstreetmap.org/?mlat=" +
    p.latitude +
    "&mlon=" +
    p.longitude +
    "#map=16/" +
    p.latitude +
    "/" +
    p.longitude
  );
}
export function OpenMap({ points }: { points: Point[] }) {
  const [selected, setSelected] = useState(0);
  const [visible, setVisible] = useState(false);
  if (!points.length) return null;
  const point = points[selected] ?? points[0];
  const { latitude: y, longitude: x } = point;
  const url =
    "https://www.openstreetmap.org/export/embed.html?bbox=" +
    [x - 0.012, y - 0.008, x + 0.012, y + 0.008].join(",") +
    "&layer=mapnik&marker=" +
    y +
    "," +
    x;
  return (
    <View style={s.card}>
      <PreviewButton
        label={
          visible ? "Ẩn bản đồ" : "Xem bản đồ · " + points.length + " điểm"
        }
        secondary
        onPress={() => setVisible(!visible)}
      />
      {visible && (
        <>
          {points.length > 1 &&
            points.map((p, i) => (
              <PreviewButton
                key={i}
                label={i + 1 + ". " + p.title}
                secondary={point !== p}
                selected={point === p}
                onPress={() => setSelected(i)}
              />
            ))}
          <MapFrame url={url} />
          <Text
            accessibilityRole="link"
            style={s.link}
            onPress={() => void Linking.openURL(mapLink(point))}
          >
            Mở {point.title} trên OpenStreetMap ↗
          </Text>
          <Text
            accessibilityRole="link"
            style={s.detail}
            onPress={() =>
              void Linking.openURL("https://www.openstreetmap.org/copyright")
            }
          >
            © OpenStreetMap contributors
          </Text>
        </>
      )}
    </View>
  );
}
