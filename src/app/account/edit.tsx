import { Redirect, useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { AccountField } from "@/features/account/AccountField";
import { useProfile } from "@/features/account/useProfile";
import { useSession } from "@/features/account/SessionProvider";
import { ProfileIdentity } from "@/features/account/ProfileIdentity";
import { PreviewButton, PreviewLayout, previewStyles as styles, stitchColors } from "@/features/stitch-preview/PreviewLayout";
import { InternalLink } from "@/features/stitch-preview/InternalLink";
import { BANKS } from "@/lib/vietqr";

export default function EditProfileScreen() {
  const { demo } = useLocalSearchParams<{ demo?: string }>();
  const demoMode = demo === "1";
  const router = useRouter();
  const { authenticated, profile } = useSession();
  const { value, error, retry } = useProfile();
  const [name, setName] = useState<string | undefined>(demoMode ? "Nguyễn An" : undefined);
  const [avatar, setAvatar] = useState<string>();
  const [saveError, setSaveError] = useState<string>();
  const [bankBin, setBankBin] = useState<string>();
  const [accountNumber, setAccountNumber] = useState<string>();
  const [accountName, setAccountName] = useState<string>();
  const [bankError, setBankError] = useState<string>();
  const bin = bankBin ?? value?.bank?.bin ?? "";
  const number = accountNumber ?? value?.bank?.accountNumber ?? "";
  const holder = accountName ?? value?.bank?.accountName ?? "";
  const [saving, setSaving] = useState(false);
  const backHref = demoMode ? "/account?demo=1" : "/account";
  const identity = demoMode ? { id: "demo-profile", displayName: "Nguyễn An", phone: null, avatarUrl: null, bank: null } : value;

  if (!authenticated && !demoMode) return <Redirect href={{ pathname: "/account/sign-in", params: { next: "profileEdit" } }} />;

  async function save() {
    if (saving || (!value && !demoMode)) return;
    const displayName = (name ?? value?.displayName ?? "").trim();
    if (!displayName || Array.from(displayName).length > 100) {
      setSaveError("Họ và tên phải có từ 1 đến 100 ký tự.");
      return;
    }
    // Tài khoản nhận tiền: để trống cả ba ô là xoá; điền thì phải đủ.
    const filled = [bin, number.trim(), holder.trim()].filter(Boolean).length;
    if (filled > 0 && filled < 3) {
      setBankError("Chọn ngân hàng và nhập đủ số tài khoản, tên chủ tài khoản.");
      return;
    }
    const bankChanged = bankBin !== undefined || accountNumber !== undefined || accountName !== undefined;
    setSaveError(undefined);
    setBankError(undefined);
    setSaving(true);
    try {
      if (!demoMode) await profile({
        displayName,
        ...(avatar !== undefined && { avatarUrl: avatar.trim() || null }),
        ...(bankChanged && { bank: filled === 3 ? { bin, accountNumber: number.replace(/\s/g, ""), accountName: holder.trim() } : null }),
      });
      if (router.canGoBack()) router.back();
      else router.replace(backHref);
    } catch (failure) {
      const message = failure instanceof Error ? failure.message : "Chưa lưu được thay đổi.";
      if (/ngân hàng|tài khoản|BIN/i.test(message)) setBankError(message);
      else setSaveError(message);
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
          <AccountField label="Đường dẫn ảnh đại diện" hint="HTTPS · để trống để xóa" value={avatar ?? value?.avatarUrl ?? ""} onChangeText={setAvatar} autoCapitalize="none" editable={!saving} maxLength={2048} />
          <AccountField label="Họ và tên" value={name ?? value?.displayName ?? ""} onChangeText={(updated) => { setName(updated); setSaveError(undefined); }} editable={!saving} autoCapitalize="words" error={saveError} />
          <Text style={styles.detail}>Tên này hiển thị trên hồ sơ TravelGo.</Text>
        </>}
        {!demoMode && !value && !error && <Text accessibilityLiveRegion="polite" style={styles.text}>Đang tải hồ sơ…</Text>}
        {error && <>
          <Text accessibilityRole="alert" style={styles.error}>{error}</Text>
          <PreviewButton label="Thử tải lại hồ sơ" secondary onPress={retry} />
        </>}
      </View>
      {(value || demoMode) && <View style={styles.card}>
        <Text accessibilityRole="header" style={local.sectionTitle}>Tài khoản nhận tiền</Text>
        <Text style={styles.detail}>Bạn cùng chuyến dùng để quét VietQR khi trả tiền cho bạn. TravelGo không chuyển tiền.</Text>
        <Text style={styles.label}>Ngân hàng</Text>
        <View style={local.banks}>
          {BANKS.map((bank) => <PreviewButton key={bank.bin} label={bank.shortName} selected={bin === bank.bin} secondary={bin !== bank.bin} disabled={saving}
            onPress={() => { setBankBin(bin === bank.bin ? "" : bank.bin); setBankError(undefined); }} />)}
        </View>
        <AccountField label="Số tài khoản" value={number} keyboardType="number-pad" maxLength={24} editable={!saving} onChangeText={(v) => { setAccountNumber(v); setBankError(undefined); }} />
        <AccountField label="Tên chủ tài khoản" placeholder="NGUYEN VAN A" value={holder} autoCapitalize="characters" maxLength={50} editable={!saving} onChangeText={(v) => { setAccountName(v); setBankError(undefined); }} error={bankError} />
        {!!value?.bank && <Text accessibilityRole="button" style={styles.link} onPress={() => { setBankBin(""); setAccountNumber(""); setAccountName(""); }}>Xoá tài khoản nhận tiền</Text>}
      </View>}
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
  banks: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  cancel: { textAlign: "center", minHeight: 44, paddingHorizontal: 18, paddingVertical: 12, color: stitchColors.primaryDark, backgroundColor: stitchColors.high, fontWeight: "700", borderRadius: 22, overflow: "hidden" },
});
