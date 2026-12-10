import { Link } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { FavoriteAction } from "@/features/favorites/FavoriteAction";
import { useFavorites } from "@/features/favorites/FavoritesProvider";
import { catalog } from "@/features/favorites/samplePlaces";
import { screenStyles as styles } from "@/features/favorites/screenStyles";

const destinations = [...new Set(catalog?.map((place) => place.destination))];

export default function PlacesScreen() {
  const [query, setQuery] = useState("");
  const [destination, setDestination] = useState("");
  const [alphabetical, setAlphabetical] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const { items, pendingId, readError, refresh, save, remove } = useFavorites();

  const needle = query.trim().toLocaleLowerCase("vi");
  const places = catalog?.filter((place) =>
    (!destination || place.destination === destination) &&
    `${place.name} ${place.category} ${place.destination}`.toLocaleLowerCase("vi").includes(needle),
  );
  if (alphabetical) places?.sort((a, b) => a.name.localeCompare(b.name, "vi"));

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <View style={styles.nav}>
          <Link href="/" style={styles.link}>Trang chủ</Link>
          <Link href="/favorites" style={styles.link}>Yêu thích</Link>
        </View>
        <Text accessibilityRole="header" style={styles.title}>Địa điểm</Text>
        {catalog ? (
          <>
            <TextInput
              accessibilityLabel="Tìm địa điểm"
              placeholder="Tìm tên địa điểm"
              placeholderTextColor="#53645e"
              value={query}
              onChangeText={setQuery}
              style={styles.input}
            />
            <View style={styles.nav}>
              {["", ...destinations].map((value) => (
                <Pressable
                  key={value}
                  accessibilityRole="button"
                  accessibilityState={{ selected: destination === value }}
                  onPress={() => setDestination(value)}
                  style={[styles.chip, destination === value && styles.selected]}
                >
                  <Text style={styles.text}>{value || "Tất cả"}</Text>
                </Pressable>
              ))}
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: alphabetical }}
                onPress={() => setAlphabetical(!alphabetical)}
                style={[styles.chip, alphabetical && styles.selected]}
              >
                <Text style={styles.text}>Sắp xếp theo tên</Text>
              </Pressable>
            </View>
          </>
        ) : <Text style={styles.text}>Danh mục địa điểm hiện chưa khả dụng.</Text>}
        {message && <Text accessibilityRole="alert" style={styles.error}>{message}</Text>}
        {readError && (
          <View>
            <Text accessibilityRole="alert" style={styles.error}>Không đọc được danh sách yêu thích.</Text>
            <Text accessibilityRole="button" onPress={() => void refresh()} style={styles.link}>Thử lại</Text>
          </View>
        )}
        {items === null && !readError && <Text style={styles.text}>Đang tải trạng thái yêu thích…</Text>}
        {places?.length === 0 && <Text style={styles.text}>Không tìm thấy địa điểm.</Text>}
        {places?.map((place) => {
          const saved = items?.some((item) => item.placeId === place.id) ?? false;
          return (
            <View key={place.id} style={styles.card}>
              <Text style={styles.name}>{place.name}</Text>
              <Text style={styles.text}>{place.destination} · {place.category}</Text>
              <Text style={styles.text}>Giờ mở cửa {place.hours}</Text>
              {items !== null && <Text style={styles.status}>{saved ? "Đã lưu" : "Chưa lưu"}</Text>}
              <FavoriteAction
                name={`${place.name}, ${place.destination}`}
                saved={saved}
                busy={pendingId === place.id}
                disabled={items === null || pendingId !== null}
                onPress={async () => {
                  setMessage(null);
                  setMessage(await (saved ? remove(place.id) : save(place.id)));
                }}
              />
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}
