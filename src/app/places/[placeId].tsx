import { Link, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Image, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { testSignInEnabled } from "@/features/account/testAuthApi";
import { FavoriteAction } from "@/features/favorites/FavoriteAction";
import { useFavorites } from "@/features/favorites/FavoritesProvider";
import { catalog } from "@/features/favorites/samplePlaces";
import { screenStyles as styles } from "@/features/favorites/screenStyles";
import { getPlace, type CataloguePlace } from "@/features/places/catalogueApi";

const vnd = new Intl.NumberFormat("vi-VN");

export default function PlaceDetails() {
  const { placeId } = useLocalSearchParams<{ placeId: string }>();
  const [attempt, setAttempt] = useState(0);
  const [remote, setRemote] = useState<{ key: string; value?: CataloguePlace | null; error?: string }>();
  const [message, setMessage] = useState<string | null>(null);
  const { items, pendingId, save, remove } = useFavorites();
  const key = `${placeId}:${attempt}`;

  useEffect(() => {
    if (catalog) return;
    let active = true;
    void getPlace(placeId).then((value) => { if (active) setRemote({ key, value }); }).catch((error: unknown) => {
      if (active) setRemote({ key, error: error instanceof Error ? error.message : "Không đọc được địa điểm." });
    });
    return () => { active = false; };
  }, [placeId, key]);

  const record = remote?.key === key ? remote : undefined;
  const realPlace = record?.value;
  const place = catalog ? catalog.find(({ id }) => id === placeId) ?? null : realPlace;
  const saved = items?.some(({ placeId: id }) => id === placeId) ?? false;

  return <SafeAreaView style={styles.screen}>
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.nav}>
        <Link href="/places" style={styles.link}>Về Khám phá</Link>
        <Link href="/favorites" style={styles.link}>Yêu thích</Link>
      </View>
      {record?.error && <View>
        <Text accessibilityRole="alert" style={styles.error}>{record.error}</Text>
        <Text accessibilityRole="button" style={styles.link} onPress={() => setAttempt((value) => value + 1)}>Thử lại</Text>
      </View>}
      {place === undefined && !record?.error && <Text style={styles.text}>Đang tải địa điểm…</Text>}
      {place === null && <Text style={styles.text}>Không còn địa điểm này trong danh mục.</Text>}
      {place && <>
        {realPlace?.imageUrl?.startsWith("https://") && <Image accessibilityIgnoresInvertColors source={{ uri: realPlace.imageUrl }} style={detailStyles.image} />}
        <Text accessibilityRole="header" style={styles.title}>{place.name}</Text>
        <Text style={styles.text}>{place.destination} · {place.category}</Text>
        <View style={styles.card}>
          {realPlace?.address && <Text style={styles.text}>{realPlace.address}</Text>}
          <Text style={styles.text}>{catalog ? `Giờ mở cửa ${place.hours}` : place.hours}</Text>
          {realPlace?.openingHours.map(({ weekday, opensAt, closesAt }) => <Text key={`${weekday}-${opensAt}-${closesAt}`} style={styles.text}>{weekday === 7 ? "Chủ nhật" : `Thứ ${weekday + 1}`} · {opensAt.slice(0, 5)}–{closesAt.slice(0, 5)}</Text>)}
          {typeof realPlace?.priceMin === "number" && <Text style={styles.text}>Giá từ {vnd.format(realPlace.priceMin)} đ/người</Text>}
          {typeof realPlace?.priceMax === "number" && <Text style={styles.text}>Giá đến {vnd.format(realPlace.priceMax)} đ/người</Text>}
        </View>
        {realPlace && testSignInEnabled && <Link href={{ pathname: "/trip", params: { placeId } }} style={styles.link}>Thêm vào lịch trình</Link>}
        <FavoriteAction name={`${place.name}, ${place.destination}`} saved={saved} busy={pendingId === placeId} disabled={items === null || pendingId !== null} onPress={async () => setMessage(await (saved ? remove(placeId) : save(placeId)))} />
        {message && <Text accessibilityRole="alert" style={styles.error}>{message}</Text>}
      </>}
    </ScrollView>
  </SafeAreaView>;
}

const detailStyles = StyleSheet.create({ image: { width: "100%", height: 210, borderRadius: 14 } });
