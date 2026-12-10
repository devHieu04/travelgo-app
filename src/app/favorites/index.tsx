import { Link } from "expo-router";
import { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { FavoriteAction } from "@/features/favorites/FavoriteAction";
import { useFavorites } from "@/features/favorites/FavoritesProvider";
import { catalog } from "@/features/favorites/samplePlaces";
import { screenStyles as styles } from "@/features/favorites/screenStyles";

const placesById = new Map(catalog?.map((place) => [place.id, place]));

export default function FavoritesScreen() {
  const { items, pendingId, readError, refresh, remove } = useFavorites();
  const [message, setMessage] = useState<string | null>(null);

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.nav}>
          <Link href="/" style={styles.link}>Trang chủ</Link>
          <Link href="/places" style={styles.link}>Địa điểm</Link>
        </View>
        <Text accessibilityRole="header" style={styles.title}>Yêu thích</Text>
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
          const place = placesById.get(item.placeId);
          const name = place?.name ?? item.lastKnownName;
          const unavailable = !!catalog && item.placeId.startsWith("sample:") && !place;
          return (
            <View key={item.placeId} style={styles.card}>
              <Text style={styles.name}>{name}</Text>
              {place && <Text style={styles.text}>{place.destination} · {place.category}</Text>}
              <Text style={styles.status}>{unavailable ? "Không còn khả dụng" : "Đã lưu"}</Text>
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
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}
