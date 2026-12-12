import { useState } from "react";
import { Text, View } from "react-native";

import { FavoriteAction } from "@/features/favorites/FavoriteAction";
import { useFavorites } from "@/features/favorites/FavoritesProvider";
import { PreviewLayout, previewStyles as styles } from "@/features/stitch-preview/PreviewLayout";

export default function FavoritesScreen() {
  const { items, pendingId, knownPlaces, readError, refresh, remove } = useFavorites();
  const [message, setMessage] = useState<string | null>(null);

  return (
    <PreviewLayout title="Yêu thích" subtitle="Địa điểm bạn đã lưu" backHref="/places" backLabel="Về Địa điểm" tab="favorites">
        {message && <Text accessibilityRole="alert" style={styles.error}>{message}</Text>}
        {readError && (
          <View>
            <Text accessibilityRole="alert" style={styles.error}>Không đọc được danh sách yêu thích.</Text>
            <Text accessibilityRole="button" onPress={() => void refresh()} style={styles.link}>Thử lại</Text>
          </View>
        )}
        {items === null && !readError && <Text style={styles.text}>Đang tải danh sách…</Text>}
        {items?.length === 0 && !readError && <Text style={styles.text}>Bạn chưa lưu địa điểm yêu thích nào.</Text>}
        {items?.map((item) => {
          const place = knownPlaces.get(item.placeId);
          const name = place?.name ?? item.lastKnownName;
          const unavailable = place === null;
          return (
            <View key={item.placeId} style={styles.card}>
              <Text style={styles.label}>{name}</Text>
              {place && <Text style={styles.detail}>{place.destination} · {place.category}</Text>}
              <View style={styles.row}>
                <Text style={styles.badge}>{unavailable ? "Không còn khả dụng" : "Đã lưu"}</Text>
                <FavoriteAction
                name={place ? `${name}, ${place.destination}` : name}
                saved
                busy={pendingId === item.placeId}
                disabled={pendingId !== null}
                onPress={async () => {
                  setMessage(null);
                  setMessage(await remove(item.placeId));
                }}
                />
              </View>
            </View>
          );
        })}
    </PreviewLayout>
  );
}
