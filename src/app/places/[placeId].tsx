import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { testSignInEnabled } from "@/features/account/testAuthApi";
import { FavoriteAction } from "@/features/favorites/FavoriteAction";
import { useFavorites } from "@/features/favorites/FavoritesProvider";
import { catalog } from "@/features/favorites/samplePlaces";
import { getPlace, type CataloguePlace } from "@/features/places/catalogueApi";
import { PlaceCover } from "@/features/places/PlaceCover";
import { PreviewLayout, previewStyles as styles } from "@/features/stitch-preview/PreviewLayout";
import { InternalLink } from "@/features/stitch-preview/InternalLink";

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

  return <PreviewLayout title="Địa điểm" subtitle={place ? place.destination : "Chi tiết địa điểm"} backHref="/places" backLabel="Về Khám phá" dismissBack tab="places" hero={place &&
    <PlaceCover id={place.id} name={place.name} category={place.category} imageUrl={realPlace?.imageUrl} large>
      <FavoriteAction name={`${place.name}, ${place.destination}`} saved={saved} busy={pendingId === placeId} disabled={items === null || pendingId !== null} compact onPress={async () => setMessage(await (saved ? remove(placeId) : save(placeId)))} />
    </PlaceCover>
  }>
      {record?.error && <View>
        <Text accessibilityRole="alert" style={styles.error}>{record.error}</Text>
        <Text accessibilityRole="button" style={styles.link} onPress={() => setAttempt((value) => value + 1)}>Thử lại</Text>
      </View>}
      {place === undefined && !record?.error && <Text style={styles.text}>Đang tải địa điểm…</Text>}
      {place === null && <Text style={styles.text}>Không còn địa điểm này trong danh mục.</Text>}
      {place && <>
        <Text accessibilityRole="header" style={styles.title}>{place.name}</Text>
        <Text style={styles.detail}>{realPlace?.address ?? place.address ?? place.destination}</Text>
        <View style={styles.row}>
          <Text style={styles.badge}>{catalog ? `Giờ mở cửa ${place.hours}` : place.hours}</Text>
          {place.rating !== undefined && <Text style={styles.detail}>★ {place.rating} ({place.reviewCount ?? 0} đánh giá)</Text>}
          {items !== null && <Text style={styles.detail}>{saved ? "Đã lưu" : "Chưa lưu"}</Text>}
        </View>
        <View style={styles.card}>
          <Text accessibilityRole="header" style={styles.label}>Giới thiệu &amp; Trải nghiệm</Text>
          <Text style={styles.text}>{place.description ?? "Thông tin trải nghiệm đang được cập nhật."}</Text>
        </View>
        {realPlace && realPlace.latitude !== null && realPlace.longitude !== null && <View style={styles.card}>
          <Text accessibilityRole="header" style={styles.label}>Tọa độ GPS</Text>
          <Text style={styles.text}>{realPlace.latitude}, {realPlace.longitude}</Text>
        </View>}
        <View style={styles.card}>
          <Text accessibilityRole="header" style={styles.label}>Giờ mở cửa trong tuần</Text>
          {!realPlace?.openingHours.length && <Text style={styles.detail}>{catalog ? place.hours : "Chưa có giờ mở cửa theo ngày."}</Text>}
          {realPlace?.openingHours.map(({ weekday, opensAt, closesAt }) => <Text key={`${weekday}-${opensAt}-${closesAt}`} style={styles.text}>{weekday === 7 ? "Chủ nhật" : `Thứ ${weekday + 1}`} · {opensAt.slice(0, 5)}–{closesAt.slice(0, 5)}</Text>)}
        </View>
        {realPlace && (realPlace.priceMin !== null || realPlace.priceMax !== null || realPlace.typicalDurationMinutes !== null) && <View style={styles.card}>
          <Text accessibilityRole="header" style={styles.label}>Thông tin tham khảo</Text>
          {realPlace.priceMin !== null && <Text style={styles.text}>Giá từ {vnd.format(realPlace.priceMin)} đ/người</Text>}
          {realPlace.priceMax !== null && <Text style={styles.text}>Giá đến {vnd.format(realPlace.priceMax)} đ/người</Text>}
          {realPlace.typicalDurationMinutes !== null && <Text style={styles.detail}>Thời lượng tham quan {realPlace.typicalDurationMinutes} phút</Text>}
        </View>}
        <View style={styles.row}>
          <InternalLink href="/places" style={styles.link} dismiss>Đóng</InternalLink>
          {realPlace && testSignInEnabled && <InternalLink href={{ pathname: "/trip", params: { placeId, fromPlace: "detail" } }} style={StyleSheet.flatten([styles.button, styles.buttonLabel])} replace={false}>Thêm vào lịch trình</InternalLink>}
          {catalog && <InternalLink href={{ pathname: "/trip", params: { tripId: "demo" } }} style={StyleSheet.flatten([styles.button, styles.buttonLabel])}>Xem chuyến đi mẫu</InternalLink>}
        </View>
        {message && <Text accessibilityRole="alert" style={styles.error}>{message}</Text>}
      </>}
  </PreviewLayout>;
}
