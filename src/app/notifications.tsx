import { useFocusEffect, router, Redirect } from "expo-router";
import { useCallback, useState } from "react";
import { Text, Pressable } from "react-native";
import { useSession } from "@/features/account/SessionProvider";
import {
  PreviewButton,
  PreviewLayout,
  previewStyles as s,
} from "@/features/stitch-preview/PreviewLayout";
type Notice = {
  id: string;
  tripId: string;
  title: string;
  screen: "trip" | "members" | "fund" | "polls";
  text: string;
  readAt: string | null;
  createdAt: string;
};
export default function Inbox() {
  const { authenticated, tripRequest } = useSession();
  const [result, setResult] = useState<{
    data: Notice[];
    source: typeof tripRequest;
  }>();
  const [error, setError] = useState("");
  const reload = useCallback(() => {
    let active = true;
    void tripRequest<Notice[]>("/notifications")
      .then((data) => {
        if (active) {
          setResult({ data, source: tripRequest });
          setError("");
        }
      })
      .catch(() => {
        if (active) setError("Không tải được thông báo.");
      });
    return () => {
      active = false;
    };
  }, [tripRequest]);
  useFocusEffect(reload);
  if (!authenticated) return <Redirect href="/trips" />;
  const list = result?.source === tripRequest ? result.data : undefined;
  async function open(n: Notice) {
    try {
      await tripRequest("/notifications/" + n.id + "/read", "POST");
      const paths = {
        trip: "/trip",
        members: "/trip/members",
        fund: "/trip/fund",
        polls: "/trip/polls",
      } as const;
      router.push({ pathname: paths[n.screen], params: { tripId: n.tripId } });
    } catch {
      setError("Không mở được thông báo. Tải lại để kiểm tra quyền.");
    }
  }
  return (
    <PreviewLayout
      title="Thông báo"
      subtitle="Hoạt động của các nhóm"
      backHref="/trips"
      backLabel="Chuyến đi"
    >
      {error ? (
        <Text style={s.error}>{error}</Text>
      ) : !list ? (
        <Text>Đang tải…</Text>
      ) : !list.length ? (
        <Text>Chưa có thông báo.</Text>
      ) : null}
      <PreviewButton label="Làm mới" secondary onPress={reload} />
      {list?.map((n) => (
        <Pressable
          accessibilityRole="button"
          key={n.id}
          onPress={() => void open(n)}
          style={s.card}
        >
          <Text style={s.label}>
            {!n.readAt ? "● Mới · " : ""}
            {n.title}
          </Text>
          <Text style={s.text}>{n.text}</Text>
          <Text style={s.detail}>
            {new Date(n.createdAt).toLocaleString("vi-VN")}
          </Text>
        </Pressable>
      ))}
    </PreviewLayout>
  );
}
