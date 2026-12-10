import { Link } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { testSignInEnabled } from "@/features/account/testAuthApi";
import { FavoriteAction } from "@/features/favorites/FavoriteAction";
import { useFavorites } from "@/features/favorites/FavoritesProvider";
import { catalog } from "@/features/favorites/samplePlaces";
import { screenStyles as styles } from "@/features/favorites/screenStyles";
import { listDestinations, listPlaces, placeCategories, type CataloguePlace, type Destination } from "@/features/places/catalogueApi";

const destinations = [...new Set(catalog?.map((place) => place.destination))];

export default function PlacesScreen() {
  const [query, setQuery] = useState("");
  const [destination, setDestination] = useState("");
  const [alphabetical, setAlphabetical] = useState(false);
  const [kind, setKind] = useState("");
  const [onlyOpen, setOnlyOpen] = useState(false);
  const [offset, setOffset] = useState(0);
  const [retry, setRetry] = useState(0);
  const [remoteDestinations, setRemoteDestinations] = useState<Destination[]>([]);
  const [remote, setRemote] = useState<{ key: string; items: CataloguePlace[]; total: number; error?: string }>();
  const [message, setMessage] = useState<string | null>(null);
  const { items, pendingId, readError, refresh, save, remove } = useFavorites();

  const key = JSON.stringify([query.trim(), destination, kind, retry]);
  useEffect(() => {
    if (catalog) return;
    let active = true;
    void listDestinations().then((result) => { if (active) setRemoteDestinations(result); }).catch(() => {});
    return () => { active = false; };
  }, [retry]);

  useEffect(() => {
    if (catalog) return;
    let active = true;
    const timer = setTimeout(() => {
      void listPlaces({ q: query, offset, destinationId: destination, kind }).then((page) => {
        if (!active) return;
        setRemote((current) => ({ key, total: page.total, items: offset > 0 && current?.key === key ? [...current.items.slice(0, offset), ...page.items] : page.items }));
      }).catch((error: unknown) => {
        if (!active) return;
        setRemote({ key, items: [], total: 0, error: error instanceof Error ? error.message : "Không đọc được danh mục địa điểm." });
      });
    }, query.trim() ? 250 : 0);
    return () => { active = false; clearTimeout(timer); };
  }, [query, offset, destination, kind, key]);

  const needle = query.trim().toLocaleLowerCase("vi");
  const sampleResults = catalog?.filter((place) =>
    (!destination || place.destination === destination) &&
    `${place.name} ${place.category} ${place.destination}`.toLocaleLowerCase("vi").includes(needle),
  );
  if (alphabetical) sampleResults?.sort((a, b) => a.name.localeCompare(b.name, "vi"));
  const page = remote?.key === key ? remote : undefined;
  const places = catalog ? sampleResults : page?.items.filter((place) => !onlyOpen || place.hours === "Đang mở");
  const filters = catalog ? destinations.map((name) => ({ id: name, name })) : remoteDestinations;

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <View style={styles.nav}>
          <Link href="/" style={styles.link}>Trang chủ</Link>
          <Link href="/favorites" style={styles.link}>Yêu thích</Link>
        </View>
        <Text accessibilityRole="header" style={styles.title}>Địa điểm</Text>
        <>
            <TextInput
              accessibilityLabel="Tìm địa điểm"
              placeholder="Tìm tên địa điểm"
              placeholderTextColor="#53645e"
              value={query}
              maxLength={120}
              onChangeText={(input) => { setQuery(input); setOffset(0); }}
              style={styles.input}
            />
            <View style={styles.nav}>
              {[{ id: "", name: "Tất cả" }, ...filters].map(({ id, name }) => (
                <Pressable
                  key={id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: destination === id }}
                  onPress={() => { setDestination(id); setOffset(0); }}
                  style={[styles.chip, destination === id && styles.selected]}
                >
                  <Text style={styles.text}>{name}</Text>
                </Pressable>
              ))}
              {catalog && <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: alphabetical }}
                onPress={() => setAlphabetical(!alphabetical)}
                style={[styles.chip, alphabetical && styles.selected]}
              >
                <Text style={styles.text}>Sắp xếp theo tên</Text>
              </Pressable>}
            </View>
            {!catalog && <View style={styles.nav}>
              {Object.entries(placeCategories).map(([id, label]) => <Pressable key={id} accessibilityRole="button" accessibilityState={{ selected: kind === id }} onPress={() => { setKind(kind === id ? "" : id); setOffset(0); }} style={[styles.chip, kind === id && styles.selected]}><Text style={styles.text}>{label}</Text></Pressable>)}
              <Pressable accessibilityRole="button" accessibilityState={{ selected: onlyOpen }} onPress={() => setOnlyOpen(!onlyOpen)} style={[styles.chip, onlyOpen && styles.selected]}><Text style={styles.text}>Đang mở cửa</Text></Pressable>
            </View>}
          </>
        {!catalog && !page && <Text style={styles.text}>Đang tải danh mục…</Text>}
        {page?.error && <View>
          <Text accessibilityRole="alert" style={styles.error}>{page.error}</Text>
          <Text accessibilityRole="button" style={styles.link} onPress={() => { setOffset(0); setRetry(retry + 1); }}>Thử tải lại danh mục</Text>
        </View>}
        {message && <Text accessibilityRole="alert" style={styles.error}>{message}</Text>}
        {readError && (
          <View>
            <Text accessibilityRole="alert" style={styles.error}>Không đọc được danh sách yêu thích.</Text>
            <Text accessibilityRole="button" onPress={() => void refresh()} style={styles.link}>Thử lại</Text>
          </View>
        )}
        {items === null && !readError && <Text style={styles.text}>Đang tải trạng thái yêu thích…</Text>}
        {places?.length === 0 && !page?.error && <Text style={styles.text}>Không tìm thấy địa điểm.</Text>}
        {places?.map((place) => {
          const saved = items?.some((item) => item.placeId === place.id) ?? false;
          return (
            <View key={place.id} style={styles.card}>
              <Text style={styles.name}>{place.name}</Text>
              <Text style={styles.text}>{place.destination} · {place.category}</Text>
              <Text style={styles.text}>{catalog ? `Giờ mở cửa ${place.hours}` : place.hours}</Text>
              {"address" in place && typeof place.address === "string" && <Text style={styles.text}>{place.address}</Text>}
              <Link href={{ pathname: "/places/[placeId]", params: { placeId: place.id } }} style={styles.link}>Xem chi tiết {place.name}</Link>
              {!catalog && testSignInEnabled && <Link href={{ pathname: "/trip", params: { placeId: place.id } }} style={styles.link}>Thêm vào lịch trình</Link>}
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
        {!catalog && page && !page.error && page.items.length < page.total && <Text accessibilityRole="button" style={styles.link} onPress={() => setOffset(page.items.length)}>Tải thêm địa điểm</Text>}
      </ScrollView>
    </SafeAreaView>
  );
}
