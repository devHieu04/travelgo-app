import { useCallback, useState } from "react";
import { useFocusEffect, Redirect } from "expo-router";
import { Text, View } from "react-native";
import { useSession } from "@/features/account/SessionProvider";
import {
  PreviewButton,
  PreviewLayout,
  previewStyles as s,
} from "@/features/stitch-preview/PreviewLayout";
import { loadOffline, removeOffline } from "@/features/trips/offline";
import { formatVnDate } from "@/lib/money";
export default function Offline() {
  const { ready, cacheId, authenticated } = useSession();
  const [data, setData] = useState<{
    scope: string;
    trips: ReturnType<typeof loadOffline>;
  }>();
  const [error, setError] = useState("");
  const refresh = useCallback(() => {
    if (!cacheId) return;
    try {
      setData({ scope: cacheId, trips: loadOffline(cacheId) });
    } catch {
      setError("Không đọc được bản lưu trên thiết bị.");
    }
  }, [cacheId]);
  useFocusEffect(
    useCallback(() => {
      refresh();
      const t = setInterval(refresh, 30000);
      return () => clearInterval(t);
    }, [refresh]),
  );
  if (ready && !authenticated) return <Redirect href="/trips" />;
  const trips = data?.scope === cacheId ? data?.trips : undefined;
  return (
    <PreviewLayout
      title="Lịch ngoại tuyến"
      subtitle="Chỉ đọc · Có hiệu lực 24 giờ"
      backHref="/trips"
      backLabel="Chuyến đi"
    >
      <Text style={s.detail}>
        Bản lưu có thể đã cũ. Mở chuyến khi có mạng để lưu lại. Đăng xuất sẽ xóa
        dữ liệu này.
      </Text>
      {!!error && <Text style={s.error}>{error}</Text>}
      {trips?.length === 0 && (
        <Text style={s.text}>
          Mở một chuyến và chọn Lưu lịch ngoại tuyến để xem khi mất mạng.
        </Text>
      )}
      {trips?.map((t) => (
        <View key={t.id} style={s.card}>
          <Text style={s.label}>
            {t.title} · {formatVnDate(t.date)}
          </Text>
          <Text style={s.detail}>
            Lưu lúc {new Date(t.timestamp).toLocaleString("vi-VN")}
          </Text>
          {t.items.map((i, index) => (
            <View key={index}>
              <Text style={s.text}>
                Ngày {i.dayIndex} · {i.startTime} {i.title}
              </Text>
              {i.address && <Text style={s.detail}>{i.address}</Text>}
            </View>
          ))}
          <PreviewButton
            secondary
            label="Xóa bản ngoại tuyến"
            onPress={() => {
              try {
                removeOffline(cacheId!, t.id);
                refresh();
              } catch {
                setError("Không xóa được bản lưu.");
              }
            }}
          />
        </View>
      ))}
    </PreviewLayout>
  );
}
