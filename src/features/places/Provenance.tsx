import { Linking, Share, Text, View } from "react-native";
import { useState } from "react";
import * as Clipboard from "expo-clipboard";
import { useSession } from "@/features/account/SessionProvider";
import { AccountField } from "@/features/account/AccountField";
import {
  PreviewButton,
  previewStyles as s,
} from "@/features/stitch-preview/PreviewLayout";
import type { CataloguePlace } from "./catalogueApi";
import { OpenMap, mapLink } from "./OpenMap";
export function Provenance({ place: p }: { place: CataloguePlace }) {
  const { authenticated, tripRequest } = useSession();
  const [reason, setReason] = useState(""),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  const [now] = useState(() => Date.now());
  const point =
    p.latitude !== null && p.longitude !== null
      ? { latitude: p.latitude, longitude: p.longitude, title: p.name }
      : null;
  const source = p.sourceUrl?.startsWith("https://") ? p.sourceUrl : null;
  async function report() {
    setBusy(true);
    try {
      await tripRequest("/places/" + p.id + "/reports", "POST", { reason });
      setReason("");
      setMessage("Đã gửi báo sai để quản trị viên kiểm tra.");
    } catch {
      setMessage("Chưa gửi được báo sai. Hãy thử lại.");
    } finally {
      setBusy(false);
    }
  }
  async function share() {
    const message = [p.name, p.address, point ? mapLink(point) : source]
      .filter(Boolean)
      .join("\n");
    try {
      await Share.share({ message });
    } catch {
      try {
        await Clipboard.setStringAsync(message);
        setMessage("Đã sao chép thông tin.");
      } catch {
        setMessage("Không thể chia sẻ lúc này.");
      }
    }
  }
  return (
    <>
      {point && <OpenMap points={[point]} />}
      <View style={s.card}>
        <Text style={s.label}>Nguồn thông tin</Text>
        {source ? (
          <Text
            accessibilityRole="link"
            onPress={() => void Linking.openURL(source)}
            style={s.link}
          >
            {source} ↗
          </Text>
        ) : (
          <Text style={s.detail}>Chưa có nguồn công khai.</Text>
        )}
        <Text style={s.detail}>
          {p.dataVerifiedAt
            ? "Đã kiểm tra " +
              new Date(p.dataVerifiedAt).toLocaleDateString("vi-VN") +
              (now - Date.parse(p.dataVerifiedAt) > 90 * 86400000
                ? " · Hơn 90 ngày, hãy kiểm tra lại trước khi đi."
                : "")
            : "Chưa xác minh. Giá và giờ mở cửa chỉ để tham khảo."}
        </Text>
        <PreviewButton
          secondary
          label="Chia sẻ địa điểm"
          onPress={() => void share()}
        />
        {authenticated && (
          <>
            <AccountField
              label="Báo thông tin sai"
              placeholder="Giờ mở cửa, giá vé…"
              value={reason}
              onChangeText={setReason}
              maxLength={500}
            />
            <PreviewButton
              secondary
              label="Gửi báo sai"
              disabled={!reason.trim() || busy}
              onPress={() => void report()}
            />
          </>
        )}
        {!!message && (
          <Text accessibilityRole="alert" style={s.detail}>
            {message}
          </Text>
        )}
      </View>
    </>
  );
}
