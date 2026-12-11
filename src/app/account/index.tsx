import { Link, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";

import { useTestProfile } from "@/features/account/useTestProfile";
import { useTestSession } from "@/features/account/TestSessionProvider";
import { ProfileIdentity } from "@/features/account/ProfileIdentity";
import { PreviewButton, PreviewLayout, previewStyles } from "@/features/stitch-preview/PreviewLayout";
import { TripList } from "@/features/trips/TripList";
import type { TestProfile } from "@/features/account/testAuthApi";

const demoProfile: TestProfile = { id: "demo-profile", displayName: "Nguyễn An", avatarUrl: null };

export default function AccountScreen() {
  const { demo } = useLocalSearchParams<{ demo?: string }>();
  const demoMode = demo === "1";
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
    <PreviewLayout title="Profile" subtitle="Thông tin tài khoản TravelGo" backHref="/" backLabel="Trang chủ" tab="account" hero={!authenticated || value || demoMode ? <ProfileIdentity profile={authenticated ? value ?? undefined : demoMode ? demoProfile : undefined} /> : undefined}>
      {demoMode ? <>
        <View style={previewStyles.card}>
          <Text style={previewStyles.badge}>Đã xác minh danh tính</Text>
          <Text style={previewStyles.label}>Hành trình đã đi</Text>
          <Text style={previewStyles.text}>Khám phá Đà Nẵng 3 ngày 2 đêm</Text>
          <Text style={previewStyles.detail}>Đã hoàn thành · 15/06/2025 – 17/06/2025</Text>
          <Link href="/account/edit?demo=1" style={previewStyles.link}>Chỉnh sửa hồ sơ</Link>
        </View>
        <View style={previewStyles.card}>
          <Text style={previewStyles.label}>Tài khoản nhận tiền nhóm VietQR</Text>
          <Text style={previewStyles.text}>Ngân hàng Quân Đội · Nguyễn An</Text>
          <Text style={previewStyles.detail}>Quyết toán minh bạch</Text>
          <Text style={previewStyles.success}>Đã xác thực</Text>
        </View>
      </> : authenticated ? <>
        <View style={previewStyles.card}>
          {value && <>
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
