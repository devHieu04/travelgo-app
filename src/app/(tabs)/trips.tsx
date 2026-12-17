import { router } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";

import { AccountField } from "@/features/account/AccountField";
import { useSession } from "@/features/account/SessionProvider";
import { PreviewButton, PreviewLayout, previewStyles as styles } from "@/features/stitch-preview/PreviewLayout";
import { InternalLink } from "@/features/stitch-preview/InternalLink";
import { inviteTokenFrom } from "@/features/trips/inviteLink";
import { TripList } from "@/features/trips/TripList";

/** Tab Chuyến đi: danh sách chuyến, tạo chuyến mới, mở link mời được gửi qua Zalo/Messenger. */
export default function TripsTab() {
  const { authenticated } = useSession();
  const [link, setLink] = useState("");
  const [linkError, setLinkError] = useState<string>();

  function openInvite() {
    const token = inviteTokenFrom(link);
    if (!token) {
      setLinkError("Dán đúng link mời TravelGo mà bạn nhận được.");
      return;
    }
    setLinkError(undefined);
    setLink("");
    router.push({ pathname: "/invite/[token]", params: { token } });
  }

  return <PreviewLayout title="Chuyến đi" subtitle="Các chuyến bạn đang lên kế hoạch cùng nhóm" backHref="/" backLabel="Tổng quan" root>
    {authenticated ? <>
      <PreviewButton label="＋  Tạo chuyến đi mới" onPress={() => router.push("/trip/new")} />
      <InternalLink href="/offline" style={styles.link}>Lịch ngoại tuyến ›</InternalLink>
      <InternalLink href="/notifications" style={styles.link}>Thông báo của nhóm ›</InternalLink>
      <TripList title="Chuyến đi của bạn" showActions />
    </> : <View style={styles.card}>
      <Text accessibilityRole="header" style={styles.label}>Đăng nhập để lên kế hoạch cùng nhóm</Text>
      <Text style={styles.detail}>Tạo chuyến, mời bạn bè, ghi chi tiêu và chia tiền minh bạch.</Text>
      <PreviewButton label="Đăng nhập bằng số điện thoại" onPress={() => router.push("/account/sign-in")} />
      <InternalLink href={{ pathname: "/trip", params: { tripId: "demo" } }} style={styles.link}>Xem chuyến đi mẫu →</InternalLink>
    </View>}
    <View style={styles.card}>
      <Text accessibilityRole="header" style={styles.label}>Có link mời?</Text>
      <AccountField label="Link mời" placeholder="Dán link nhận được qua Zalo/Messenger" value={link} error={linkError} autoCapitalize="none" onChangeText={setLink} onSubmitEditing={openInvite} />
      <PreviewButton label="Mở lời mời" secondary disabled={!link.trim()} onPress={openInvite} />
    </View>
  </PreviewLayout>;
}
