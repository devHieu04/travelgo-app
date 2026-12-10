import { Link } from "expo-router";
import { useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";

import { useTestProfile } from "@/features/account/useTestProfile";
import { useTestSession } from "@/features/account/TestSessionProvider";
import { PreviewButton, PreviewLayout, previewStyles } from "@/features/stitch-preview/PreviewLayout";
import { TripList } from "@/features/trips/TripList";

export default function AccountScreen() {
  const { authenticated, signOut } = useTestSession();
  const { value, error, retry } = useTestProfile();
  const [response, setResponse] = useState<string>();
  const [busy, setBusy] = useState(false);

  async function logout() {
    if (busy) return;
    setBusy(true);
    setResponse(undefined);
    try {
      await signOut();
    } catch (failure) {
      setResponse(failure instanceof Error ? failure.message : "Chưa đăng xuất được.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <PreviewLayout title="Trang cá nhân" subtitle="Thông tin tài khoản TravelGo" backHref="/" backLabel="Trang chủ" notice={authenticated ? "Tài khoản thử nghiệm" : "Chế độ khách"}>
      {authenticated ? <>
        <View style={previewStyles.card}>
          {value && <>
            <View style={previewStyles.row}>
              {value.avatarUrl?.startsWith("https://") ? <Image accessibilityIgnoresInvertColors source={{ uri: value.avatarUrl }} style={styles.avatar} /> : <View style={[styles.avatar, styles.initial]}><Text style={previewStyles.label}>{Array.from(value.displayName)[0]}</Text></View>}
              <Text accessibilityRole="header" style={previewStyles.label}>{value.displayName}</Text>
            </View>
            <Link href="/account/edit" style={previewStyles.link}>Chỉnh sửa hồ sơ</Link>
          </>}
          {!value && !error && <Text style={previewStyles.text}>Đang tải hồ sơ…</Text>}
          {error && <>
            <Text accessibilityRole="alert" style={previewStyles.error}>{error}</Text>
            <PreviewButton label="Thử tải lại hồ sơ" secondary onPress={retry} />
          </>}
        </View>
        <TripList />
        {response && <Text accessibilityRole="alert" style={previewStyles.error}>{response}</Text>}
        <PreviewButton label={busy ? "Đang đăng xuất…" : "Đăng xuất thử nghiệm"} onPress={() => void logout()} disabled={busy} />
      </> : <View style={previewStyles.card}>
        <Text style={previewStyles.text}>Bạn vẫn có thể xem Địa điểm và dùng Yêu thích.</Text>
        <Link href="/account/sign-in" style={previewStyles.link}>Mở đăng nhập</Link>
      </View>}
      <Link href="/favorites" style={previewStyles.link}>Yêu thích</Link>
    </PreviewLayout>
  );
}

const styles = StyleSheet.create({
  avatar: { width: 56, height: 56, borderRadius: 28 },
  initial: { alignItems: "center", justifyContent: "center", backgroundColor: "#c9f3ef" },
});
