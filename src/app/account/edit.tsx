import { Redirect, useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { AccountField } from "@/features/account/AccountField";
import { useTestProfile } from "@/features/account/useTestProfile";
import { useTestSession } from "@/features/account/TestSessionProvider";
import { testSignInEnabled } from "@/features/account/testAuthApi";
import { ProfileIdentity } from "@/features/account/ProfileIdentity";
import { PreviewButton, PreviewLayout, previewStyles as styles, stitchColors } from "@/features/stitch-preview/PreviewLayout";
import { InternalLink } from "@/features/stitch-preview/InternalLink";

export default function EditProfileScreen() {
  const { demo } = useLocalSearchParams<{ demo?: string }>();
  const demoMode = demo === "1";
  const router = useRouter();
  const { authenticated, profile } = useTestSession();
  const { value, error, retry } = useTestProfile();
  const [name, setName] = useState<string | undefined>(demoMode ? "Nguyễn An" : undefined);
  const [saveError, setSaveError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const backHref = demoMode ? "/account?demo=1" : "/account";
  const identity = demoMode ? { id: "demo-profile", displayName: "Nguyễn An", avatarUrl: null } : value;

  if (!authenticated && !demoMode) return <Redirect href={testSignInEnabled ? { pathname: "/account/sign-in", params: { next: "profileEdit" } } : "/account"} />;

  async function save() {
    if (saving || (!value && !demoMode)) return;
    const displayName = (name ?? value?.displayName ?? "").trim();
    if (!displayName || Array.from(displayName).length > 100) {
      setSaveError("Họ và tên phải có từ 1 đến 100 ký tự.");
      return;
    }
    setSaveError(undefined);
    setSaving(true);
    try {
      if (!demoMode) await profile(displayName);
      router.replace(backHref);
    } catch (failure) {
      setSaveError(failure instanceof Error ? failure.message : "Chưa lưu được thay đổi.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <PreviewLayout title="Chỉnh sửa hồ sơ" subtitle="Cập nhật họ và tên hiển thị" backHref={backHref} backLabel="Quay lại" hero={identity && <View style={local.intro}>
      <Text style={styles.badge}>Đang chỉnh sửa</Text>
      <ProfileIdentity profile={identity} editing demo={demoMode} />
    </View>}>
      <View style={styles.card}>
        <View style={local.heading}>
          <Text accessibilityRole="header" style={local.sectionTitle}>Thông tin cá nhân</Text>
          {identity && <Text style={styles.detail}>Bắt buộc *</Text>}
        </View>
        {(value || demoMode) && <>
          <AccountField label="Họ và tên" value={name ?? value?.displayName ?? ""} onChangeText={(updated) => { setName(updated); setSaveError(undefined); }} editable={!saving} autoCapitalize="words" error={saveError} />
          <Text style={styles.detail}>Tên này hiển thị trên hồ sơ TravelGo.</Text>
        </>}
        {!demoMode && !value && !error && <Text accessibilityLiveRegion="polite" style={styles.text}>Đang tải hồ sơ…</Text>}
        {error && <>
          <Text accessibilityRole="alert" style={styles.error}>{error}</Text>
          <PreviewButton label="Thử tải lại hồ sơ" secondary onPress={retry} />
        </>}
      </View>
      <View style={local.actions}>
        <InternalLink href={backHref} style={local.cancel}>Hủy</InternalLink>
        {identity && <View style={local.save}><PreviewButton label={saving ? "Đang lưu…" : "Lưu thay đổi"} disabled={saving} onPress={() => void save()} /></View>}
      </View>
    </PreviewLayout>
  );
}

const local = StyleSheet.create({
  intro: { gap: 8 },
  heading: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 6 },
  sectionTitle: { color: stitchColors.ink, fontSize: 20, fontWeight: "800" },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: 8, alignItems: "center" },
  save: { flexGrow: 1, flexBasis: 145 },
  cancel: { textAlign: "center", minHeight: 44, paddingHorizontal: 18, paddingVertical: 12, color: stitchColors.primaryDark, backgroundColor: stitchColors.high, fontWeight: "700", borderRadius: 22, overflow: "hidden" },
});
