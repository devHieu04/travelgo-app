import { useState } from "react";
import { Text, View } from "react-native";

import { FavoriteAction } from "@/features/favorites/FavoriteAction";
import { useFavorites } from "@/features/favorites/FavoritesProvider";
import { PreviewLayout, previewStyles as styles } from "@/features/stitch-preview/PreviewLayout";
import { InternalLink } from "@/features/stitch-preview/InternalLink";

const catalogueId = /^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i;

export default function FavoritesScreen() {
  const { items, pendingId, knownPlaces, readError, refresh, remove } = useFavorites();
  const [message, setMessage] = useState<string | null>(null);

  return (
    <PreviewLayout title="Yêu thích" subtitle="Địa điểm bạn đã lưu" backHref="/places" backLabel="Về Địa điểm" root>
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
              {!unavailable && catalogueId.test(item.placeId) && <View style={styles.row}>
                <InternalLink href={{ pathname: "/places/[placeId]", params: { placeId: item.placeId } }} accessibilityLabel={`Xem chi tiết ${name}`} style={styles.link}>Xem chi tiết ›</InternalLink>
                <InternalLink href={{ pathname: "/trip", params: { placeId: item.placeId, fromPlace: "catalogue" } }} style={styles.link}>Thêm vào lịch trình ›</InternalLink>
              </View>}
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
