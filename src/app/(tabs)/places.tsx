import * as Location from "expo-location";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

import { FavoriteAction } from "@/features/favorites/FavoriteAction";
import { useFavorites } from "@/features/favorites/FavoritesProvider";
import { catalog } from "@/features/favorites/samplePlaces";
import type { Place } from "@/features/favorites/types";
import { listDestinations, listPlaces, placeCategories, type CataloguePlace, type Destination } from "@/features/places/catalogueApi";
import { PlaceCover } from "@/features/places/PlaceCover";
import { PreviewButton, PreviewLayout, previewStyles as styles, stitchColors } from "@/features/stitch-preview/PreviewLayout";
import { InternalLink } from "@/features/stitch-preview/InternalLink";

const destinations = [...new Set(catalog?.map((place) => place.destination))];
const sampleCategories = [...new Set(catalog?.map((place) => place.category))];

export default function PlacesScreen() {
  const [query, setQuery] = useState("");
  const [destination, setDestination] = useState("");
  const [selectingDestination, setSelectingDestination] = useState(false);
  const [alphabetical, setAlphabetical] = useState(false);
  const [kind, setKind] = useState("");
  const [maxPrice,setMaxPrice]=useState<number>();
  const [rated,setRated]=useState(false);
  const [near,setNear]=useState<{latitude:number;longitude:number}>();
  async function nearby(){
    if(near){setNear(undefined);return}
    try{
      if(!(await Location.requestForegroundPermissionsAsync()).granted)throw Error();
      const {coords}=await Location.getCurrentPositionAsync({accuracy:Location.Accuracy.Balanced});
      setNear({latitude:coords.latitude,longitude:coords.longitude});setMessage(null);
    }catch{setMessage("Cần quyền vị trí để lọc quanh bạn.")}
  }
  const [onlyOpen, setOnlyOpen] = useState(false);
  const [offset, setOffset] = useState(0);
  const [retry, setRetry] = useState(0);
  const [destinationRetry, setDestinationRetry] = useState(0);
  const [remoteDestinations, setRemoteDestinations] = useState<{ attempt: number; items?: Destination[]; error?: string }>();
  const [remote, setRemote] = useState<{ key: string; items: CataloguePlace[]; total: number; error?: string }>();
  const [message, setMessage] = useState<string | null>(null);
  const { items, pendingId, readError, refresh, save, remove } = useFavorites();

  const key = JSON.stringify([query.trim(), destination, kind, retry]);
  useEffect(() => {
    if (catalog) return;
    let active = true;
    void listDestinations().then((items) => {
      if (active) setRemoteDestinations({ attempt: destinationRetry, items });
    }).catch(() => {
      if (active) setRemoteDestinations({ attempt: destinationRetry, error: "Không tải được điểm đến. Vui lòng thử lại." });
    });
    return () => { active = false; };
  }, [destinationRetry]);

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
    (!kind || place.category === kind) &&
    `${place.name} ${place.category} ${place.destination}`.toLocaleLowerCase("vi").includes(needle),
  );
  if (alphabetical) sampleResults?.sort((a, b) => a.name.localeCompare(b.name, "vi"));
  const page = remote?.key === key ? remote : undefined;
  const places = catalog ? sampleResults : !page?.error ? page?.items.filter((p) => (!onlyOpen || p.hours === "Đang mở") &&
    (!maxPrice||(p.priceMin!==null&&p.priceMin<=maxPrice))&&(!rated||(p.rating??0)>=4)&&
    (!near||(p.latitude!==null&&p.longitude!==null&&Math.hypot((p.latitude-near.latitude)*111,(p.longitude-near.longitude)*111*Math.cos(near.latitude*Math.PI/180))<=5))) : undefined;
  const destinationState = remoteDestinations?.attempt === destinationRetry ? remoteDestinations : undefined;
  const filters = catalog ? destinations.map((name) => ({ id: name, name })) : remoteDestinations?.items ?? [];
  const categoryOptions = catalog ? sampleCategories.map((label) => [label, label]) : Object.entries(placeCategories);
  const destinationName = filters.find(({ id }) => id === destination)?.name ?? "Tất cả điểm đến";

  return (
    <PreviewLayout title="Địa điểm" subtitle="Khám phá điểm đến" backHref="/" backLabel="Trang chủ" root hero={
      <View style={local.destination}>
        <View style={local.grow}><Text style={styles.detail}>Điểm đến khám phá</Text><Text style={styles.label}>{destinationName}</Text></View>
        <Pressable accessibilityRole="button" accessibilityState={{ expanded: selectingDestination }} onPress={() => setSelectingDestination(!selectingDestination)} style={local.chip}>
          <Text style={local.chipText}>Đổi điểm đến</Text>
        </Pressable>
      </View>
    }>
        {selectingDestination && <View style={styles.card}>
          <View style={styles.row}>{[{ id: "", name: "Tất cả điểm đến" }, ...filters].map(({ id, name }) => <Pressable key={id} accessibilityRole="button" accessibilityState={{ selected: destination === id }} onPress={() => { setDestination(id); setOffset(0); setSelectingDestination(false); }} style={[local.chip, destination === id && local.selected]}><Text style={[local.chipText, destination === id && local.selectedText]}>{name}</Text></Pressable>)}</View>
          {!catalog && !destinationState && <Text accessibilityLiveRegion="polite" style={styles.text}>Đang tải điểm đến…</Text>}
          {destinationState?.items?.length === 0 && <Text style={styles.detail}>Chưa có điểm đến trong danh mục.</Text>}
          {destinationState?.error && <>
            <Text accessibilityRole="alert" style={styles.error}>{destinationState.error}</Text>
            <Text accessibilityRole="button" style={styles.link} onPress={() => setDestinationRetry((value) => value + 1)}>Thử tải lại điểm đến</Text>
          </>}
        </View>}
            <TextInput
              accessibilityLabel="Tìm địa điểm"
              placeholder="Tìm tên địa điểm, món ăn, địa chỉ…"
              placeholderTextColor="#53645e"
              value={query}
              maxLength={120}
              onChangeText={(input) => { setQuery(input); setOffset(0); }}
              style={styles.input}
            />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={local.chips}>
              {[["", "Tất cả"], ...categoryOptions].map(([id, name]) => (
                <Pressable
                  key={id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: kind === id }}
                  onPress={() => { setKind(id); setOffset(0); }}
                  style={[local.chip, kind === id && local.selected]}
                >
                  <Text style={[local.chipText, kind === id && local.selectedText]}>{name}</Text>
                </Pressable>
              ))}
            </ScrollView>
            <View style={local.tools}>
              <Text style={styles.detail}>{places ? `${places.length} địa điểm${!catalog && page && !onlyOpen && page.total > places.length ? ` · ${page.total} kết quả` : ""}` : "Danh mục địa điểm"}</Text>
              {catalog ? <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: alphabetical }}
                onPress={() => setAlphabetical(!alphabetical)}
                style={[local.chip, alphabetical && local.selected]}
              >
                <Text style={[local.chipText, alphabetical && local.selectedText]}>Sắp xếp theo tên</Text>
              </Pressable> : <Pressable accessibilityRole="switch" accessibilityState={{ checked: onlyOpen }} onPress={() => setOnlyOpen(!onlyOpen)} style={[local.chip, onlyOpen && local.selected]}><Text style={[local.chipText, onlyOpen && local.selectedText]}>Đang mở cửa</Text></Pressable>}
            </View>
        {!catalog && !page && <Text style={styles.text}>Đang tải danh mục…</Text>}
        {!catalog&&<View style={styles.row}>
          <PreviewButton secondary={!maxPrice} selected={!!maxPrice} label="Giá từ ≤ 200k" onPress={()=>setMaxPrice(maxPrice?undefined:200000)}/>
          <PreviewButton secondary={!rated} selected={rated} label="Từ 4 ★" onPress={()=>setRated(!rated)}/>
          <PreviewButton secondary={!near} selected={!!near} label="Quanh tôi · 5 km" onPress={()=>void nearby()}/>
        </View>}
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
        {places?.length === 0 && !page?.error && <Text style={styles.text}>{(onlyOpen||maxPrice||rated||near) && page && page.items.length < page.total
          ? `Chưa có kết quả phù hợp trong ${page.items.length} điểm đã tải. Tải thêm để xem tiếp.`
          : "Không tìm thấy địa điểm."}</Text>}
        {places?.map((place) => {
          const saved = items?.some((item) => item.placeId === place.id) ?? false;
          return (
            <View key={place.id} style={local.card}>
              <PlaceCover id={place.id} name={place.name} category={place.category} imageUrl={"imageUrl" in place ? (place as CataloguePlace).imageUrl : null} rating={"rating" in place ? (place as Place & { rating?: number }).rating : undefined} estimatedPrice={"estimatedPrice" in place ? (place as Place & { estimatedPrice?: number }).estimatedPrice : undefined}>
              <FavoriteAction
                name={`${place.name}, ${place.destination}`}
                saved={saved}
                busy={pendingId === place.id}
                disabled={items === null || pendingId !== null}
                compact
                onPress={async () => {
                  setMessage(null);
                  setMessage(await (saved ? remove(place.id) : save(place.id)));
                }}
              />
              </PlaceCover>
              <View style={local.cardBody}>
                <Text accessibilityRole="header" style={local.placeName}>{place.name}</Text>
                <Text style={styles.detail}>{"address" in place && typeof place.address === "string" ? place.address : place.destination}</Text>
                {!catalog && <Text style={styles.detail}>{(place as CataloguePlace).dataVerifiedAt?"Đã xác minh":"Chưa xác minh"}{place.rating!==undefined?" · ★ "+place.rating:""}</Text>}
                {"reviewCount" in place && <Text style={styles.detail}>★ {String((place as Place & { rating?: number }).rating ?? "-")} ({String((place as Place & { reviewCount?: number }).reviewCount ?? 0)} đánh giá)</Text>}
                <View style={styles.row}>
                  <Text style={styles.badge}>{catalog ? `Giờ mở cửa ${place.hours}` : place.hours}</Text>
                  {items !== null && <Text style={styles.detail}>{saved ? "Đã lưu" : "Chưa lưu"}</Text>}
                </View>
                <View style={styles.row}>
                  <InternalLink href={{ pathname: "/places/[placeId]", params: { placeId: place.id } }} accessibilityLabel={`Xem chi tiết ${place.name}`} style={styles.link} replace={false}>Chi tiết</InternalLink>
                  {!catalog && <InternalLink href={{ pathname: "/trip", params: { placeId: place.id, fromPlace: "catalogue" } }} style={local.action} replace={false}>Thêm vào lịch trình</InternalLink>}
                </View>
              </View>
            </View>
          );
        })}
        {!catalog && page && !page.error && page.items.length < page.total && <Text accessibilityRole="button" style={styles.link} onPress={() => setOffset(page.items.length)}>Tải thêm địa điểm</Text>}
    </PreviewLayout>
  );
}

const local = StyleSheet.create({
  destination: { padding: 14, borderRadius: 20, backgroundColor: stitchColors.low, alignItems: "center", flexDirection: "row", gap: 12 },
  grow: { flex: 1, gap: 4 },
  chips: { gap: 8 },
  chip: { paddingHorizontal: 12, minHeight: 44, justifyContent: "center", borderRadius: 24, backgroundColor: stitchColors.card, borderWidth: 1, borderColor: stitchColors.outline },
  chipText: { color: stitchColors.primaryDark, fontSize: 13, fontWeight: "700" },
  selected: { backgroundColor: stitchColors.primary, borderColor: stitchColors.primary },
  selectedText: { color: stitchColors.card },
  tools: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap" },
  card: { overflow: "hidden", borderRadius: 24, backgroundColor: stitchColors.card, borderWidth: 1, borderColor: "#e9eafa", shadowColor: "#1b2340", shadowOpacity: 0.06, shadowRadius: 12, shadowOffset: { width: 0, height: 5 }, elevation: 2 },
  cardBody: { gap: 10, padding: 16 },
  placeName: { color: stitchColors.ink, fontSize: 21, fontWeight: "800", letterSpacing: -0.3 },
  action: { color: stitchColors.card, backgroundColor: stitchColors.primary, borderRadius: 24, overflow: "hidden", minHeight: 44, paddingVertical: 12, paddingHorizontal: 15, fontWeight: "700" },
});
