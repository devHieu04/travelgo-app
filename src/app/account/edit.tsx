import { Link, Redirect, useRouter } from "expo-router";
import { useState } from "react";
import { Text, TextInput, View } from "react-native";

import { useTestProfile } from "@/features/account/useTestProfile";
import { useTestSession } from "@/features/account/TestSessionProvider";
import { ProfileIdentity } from "@/features/account/ProfileIdentity";
import { PreviewButton, PreviewLayout, previewStyles as styles } from "@/features/stitch-preview/PreviewLayout";

export default function EditProfileScreen() {
  const router = useRouter();
  const { authenticated, profile } = useTestSession();
  const { value, error, retry } = useTestProfile();
  const [name, setName] = useState<string>();
  const [saveError, setSaveError] = useState<string>();
  const [saving, setSaving] = useState(false);

  if (!authenticated) return <Redirect href="/account/sign-in" />;

  async function save() {
    if (saving || !value) return;
    const displayName = (name ?? value.displayName).trim();
    if (!displayName || Array.from(displayName).length > 100) {
      setSaveError("Họ và tên phải có từ 1 đến 100 ký tự.");
      return;
    }
    setSaveError(undefined);
    setSaving(true);
    try {
      await profile(displayName);
      router.replace("/account");
    } catch (failure) {
      setSaveError(failure instanceof Error ? failure.message : "Chưa lưu được thay đổi.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <PreviewLayout title="Chỉnh sửa hồ sơ" subtitle="Cập nhật họ và tên hiển thị" backHref="/account" backLabel="Về trang cá nhân" hero={value ? <ProfileIdentity profile={value} /> : undefined}>
      <View style={styles.card}>
        <Text accessibilityRole="header" style={styles.label}>Thông tin cá nhân</Text>
        {value && <>
          <Text style={styles.label}>Họ và tên</Text>
          <TextInput accessibilityLabel="Họ và tên" value={name ?? value.displayName} onChangeText={(updated) => { setName(updated); setSaveError(undefined); }} editable={!saving} autoCapitalize="words" style={styles.input} />
          {saveError && <Text accessibilityRole="alert" style={styles.error}>{saveError}</Text>}
        </>}
        {!value && !error && <Text style={styles.text}>Đang tải hồ sơ…</Text>}
        {error && <>
          <Text accessibilityRole="alert" style={styles.error}>{error}</Text>
          <PreviewButton label="Thử tải lại hồ sơ" secondary onPress={retry} />
        </>}
      </View>
      <View style={styles.row}>
        <Link href="/account" replace style={styles.link}>Hủy</Link>
        {value && <PreviewButton label={saving ? "Đang lưu…" : "Lưu thay đổi"} disabled={saving} onPress={() => void save()} />}
      </View>
    </PreviewLayout>
  );
}
