import * as Picker from "expo-image-picker";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import * as Location from "expo-location";
import { useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { AppState, Image, Text, View } from "react-native";
import { AccountField } from "@/features/account/AccountField";
import { useSession } from "@/features/account/SessionProvider";
import { OpenMap } from "@/features/places/OpenMap";
import {
  PreviewButton as Button,
  PreviewLayout,
  previewStyles as s,
} from "@/features/stitch-preview/PreviewLayout";
import { TripPageState } from "@/features/trips/TripPageState";
import { useTripData } from "@/features/trips/useTripData";
import type { TripDetail } from "@/features/trips/tripTypes";
import { newId } from "@/lib/id";
type Memory = {
  id: string;
  day: number;
  text: string;
  shared: boolean;
  photo: string | null;
  author: string;
  mine: boolean;
  createdAt: string;
};
type Fix = {
  name: string;
  memberId: string;
  latitude: number;
  longitude: number;
  updated: number;
  until: number;
  mine: boolean;
};

function Locations({ tripId }: { tripId: string }) {
  const { tripRequest } = useSession();
  const { data, reload, error } = useTripData<Fix[]>(tripId, "/locations");
  const [message, setMessage] = useState("");
  const [sharing, setSharing] = useState(false);
  const [now, setNow] = useState(() => clockNow());
  const active = useRef(0);
  const running = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const path = "/trips/" + tripId + "/locations";
  const stop = useCallback(() => {
    active.current++;
    clearTimeout(timer.current);
    if (!running.current) return;
    running.current = false;
    setSharing(false);
    setMessage("Đã dừng chia sẻ.");
    void tripRequest(path, "DELETE")
      .then(() => reload())
      .catch(() =>
        setMessage("Đã dừng gửi. Vị trí cuối sẽ tự ẩn trong 60 giây."),
      );
  }, [path, tripRequest, reload]);
  useFocusEffect(
    useCallback(() => {
      const sub = AppState.addEventListener("change", (state) => {
        if (state === "background") stop();
      });
      const interval = setInterval(() => {
        setNow(clockNow());
        void reload();
      }, 10000);
      return () => {
        clearInterval(interval);
        sub.remove();
        stop();
      };
    }, [stop, reload]),
  );
  async function start(minutes: number) {
    if (running.current) return;
    const version = ++active.current;
    running.current = true;
    setSharing(true);
    setMessage("Đang lấy vị trí…");
    const until = clockNow() + minutes * 60000;
    async function update(id?: string) {
      if (version !== active.current) return;
      if (clockNow() >= until || AppState.currentState === "background") {
        stop();
        return;
      }
      try {
        if (
          !id &&
          !(await Location.requestForegroundPermissionsAsync()).granted
        )
          throw Error();
        if (version !== active.current) return;
        const { coords } = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        if (version !== active.current) return;
        if (clockNow() >= until) {
          stop();
          return;
        }
        const fix = await tripRequest<{ id: string; until: number }>(
          path,
          "POST",
          {
            id,
            latitude: coords.latitude,
            longitude: coords.longitude,
            minutes,
          },
        );
        if (version !== active.current) {
          void tripRequest(path, "DELETE").catch(() => undefined);
          return;
        }
        setMessage(
          "Đang chia sẻ tới " + new Date(fix.until).toLocaleTimeString("vi-VN"),
        );
        await reload();
        if (version === active.current)
          timer.current = setTimeout(
            () => void update(fix.id),
            Math.min(20000, Math.max(0, until - clockNow())),
          );
      } catch {
        if (version === active.current) {
          stop();
          setMessage("Đã dừng chia sẻ. Kiểm tra quyền vị trí và mạng.");
        }
      }
    }
    await update();
  }
  const visible =
    data?.filter((p) => now < p.until && now - p.updated < 60000) ?? [];
  return (
    <View style={s.card}>
      <Text style={s.label}>Vị trí cùng nhóm</Text>
      <Text style={s.detail}>
        Chỉ thành viên chuyến xem được. Chia sẻ dừng khi rời màn hình hoặc đưa
        app vào nền. Nếu mất mạng, điểm cuối tự ẩn trong 60 giây.
      </Text>
      {sharing || visible.some((p) => p.mine) ? (
        <Button
          label="Dừng chia sẻ"
          onPress={() => {
            running.current = true;
            stop();
            setMessage("Đã dừng chia sẻ.");
          }}
        />
      ) : (
        <View style={s.row}>
          {[15, 60].map((n) => (
            <Button
              key={n}
              label={"Chia sẻ " + n + " phút"}
              secondary
              onPress={() => void start(n)}
            />
          ))}
        </View>
      )}
      {!!message && <Text style={s.text}>{message}</Text>}
      {!!error && <Text style={s.error}>{error}</Text>}
      {visible.map((p) => (
        <Text key={p.memberId} style={s.text}>
          {p.name} · {new Date(p.updated).toLocaleTimeString("vi-VN")}
        </Text>
      ))}
      <OpenMap points={visible.map((p) => ({ ...p, title: p.name }))} />
    </View>
  );
}

export default function Experience() {
  const { tripId } = useLocalSearchParams<{ tripId: string }>();
  const { authenticated, tripRequest } = useSession();
  const trip = useTripData<TripDetail>(tripId);
  const feed = useTripData<Memory[]>(tripId, "/memories");
  const [text, setText] = useState(""),
    [day, setDay] = useState("1"),
    [shared, setShared] = useState(false),
    [photo, setPhoto] = useState<string | null>(null);
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [confirm, setConfirm] = useState("");
  const [id, setId] = useState(newId);
  async function choose() {
    setBusy(true);
    setError("");
    try {
      const result = await Picker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        quality: 0.8,
      });
      if (result.canceled) return;
      const a = result.assets[0];
      const context = ImageManipulator.manipulate(a.uri);
      context.resize(a.width >= a.height ? { width: 480 } : { height: 480 });
      const resized = await context.renderAsync();
      const image = await resized.saveAsync({
        format: SaveFormat.JPEG,
        compress: 0.55,
        base64: true,
      });
      if (!image.base64 || image.base64.length > 85000) throw Error();
      setPhoto(image.base64);
    } catch {
      setError("Chưa đọc được ảnh. Hãy chọn ảnh nhỏ hơn.");
    } finally {
      setBusy(false);
    }
  }
  async function save(remove?: string) {
    setBusy(true);
    setError("");
    try {
      const path = "/trips/" + tripId + "/memories";
      if (remove) await tripRequest(path + "/" + remove, "DELETE");
      else {
        await tripRequest(path, "POST", {
          id,
          day: Number(day),
          shared,
          text,
          photo,
        });
        setId(newId());
        setText("");
        setPhoto(null);
        setShared(false);
      }
      setConfirm("");
      await feed.reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Chưa lưu được.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <PreviewLayout
      title="Nhật ký chuyến đi"
      subtitle={trip.data?.title ?? "Kỷ niệm của bạn"}
      backHref={{ pathname: "/trip", params: { tripId } }}
      backLabel="Lịch trình"
    >
      <TripPageState
        screen="trip"
        tripId={tripId}
        authenticated={authenticated}
        loading={trip.loading || feed.loading}
        error={trip.error ?? feed.error}
        reload={() => void Promise.all([trip.reload(), feed.reload()])}
      />
      {trip.data && trip.data.status !== "cancelled" && (
        <>
          <Locations tripId={tripId} />
          <View style={s.card}>
            <AccountField
              label="Ngày thứ"
              hint={"1 – " + trip.data.daysCount}
              value={day}
              keyboardType="number-pad"
              onChangeText={setDay}
            />
            <AccountField
              label="Kỷ niệm hôm nay"
              value={text}
              onChangeText={setText}
              multiline
              maxLength={1500}
              editable={!busy}
            />
            {photo && (
              <Image
                source={{ uri: "data:image/jpeg;base64," + photo }}
                style={{ height: 200, borderRadius: 14 }}
              />
            )}
            <Button
              secondary
              disabled={busy}
              label={photo ? "Bỏ ảnh" : "Chọn ảnh"}
              onPress={() => (photo ? setPhoto(null) : void choose())}
            />
            <Button
              secondary
              disabled={busy}
              label={
                shared
                  ? "Cả nhóm xem được · Đổi về riêng tư"
                  : "Chỉ mình tôi · Đổi sang chia sẻ nhóm"
              }
              onPress={() => setShared(!shared)}
            />
            <Button
              label={shared ? "Đăng cho nhóm" : "Lưu riêng tư"}
              disabled={busy || !text.trim()}
              onPress={() => void save()}
            />
          </View>
        </>
      )}
      {!!error && <Text style={s.error}>{error}</Text>}
      {feed.data?.map((m) => (
        <View key={m.id} style={s.card}>
          <Text style={s.label}>
            Ngày {m.day} · {m.author} · {m.shared ? "Cả nhóm" : "Riêng tư"}
          </Text>
          <Text style={s.text}>{m.text}</Text>
          {m.photo && (
            <Image
              accessibilityLabel="Ảnh nhật ký"
              source={{ uri: "data:image/jpeg;base64," + m.photo }}
              style={{ height: 240, borderRadius: 14 }}
            />
          )}
          {m.mine && (
            <Button
              secondary
              disabled={busy}
              label={confirm === m.id ? "Xác nhận xóa" : "Xóa kỷ niệm"}
              onPress={() =>
                confirm === m.id ? void save(m.id) : setConfirm(m.id)
              }
            />
          )}
        </View>
      ))}
    </PreviewLayout>
  );
}

function clockNow() { return Date.now(); }
