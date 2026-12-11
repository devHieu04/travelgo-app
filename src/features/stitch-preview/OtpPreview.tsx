import { Link, useLocalSearchParams } from "expo-router";
import { useState, type ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { AccountField } from "@/features/account/AccountField";
import { accountContinuation } from "@/features/account/accountContinuation";
import { useTestSession } from "@/features/account/TestSessionProvider";
import { PreviewButton, PreviewLayout, previewStyles as styles, stitchColors } from "./PreviewLayout";

const validCode = "123456";
const expiredCode = "111111";
type Form = { name: string; email: string; password: string };
type FieldErrors = Partial<Record<keyof Form, string>>;
type Result = "wrong" | "expired" | "verified";

const blankForm = { name: "", email: "", password: "" };

function passwordScore(value: string) {
  return [value.length >= 8, /[A-Z]/.test(value), /\d/.test(value), /[^a-zA-Z0-9\s]/.test(value)].filter(Boolean).length;
}

function checkFields(form: Form): FieldErrors {
  const errors: FieldErrors = {};
  if (!form.name.trim()) errors.name = "Nhập họ và tên.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errors.email = "Nhập email mẫu đúng định dạng.";
  if (passwordScore(form.password) < 4) {
    errors.password = "Dùng ít nhất 8 ký tự gồm chữ hoa, số và ký tự đặc biệt.";
  }
  return errors;
}

export function OtpPreview({ registration = false, testSignIn }: { registration?: boolean; testSignIn?: ReactNode }) {
  const routeParams = useLocalSearchParams();
  const { params, destination } = accountContinuation(routeParams);
  const { pendingInvite, setPendingInvite } = useTestSession();
  const fromHome = routeParams.authFrom === "home";
  const authParams = { ...params, ...(fromHome && { authFrom: "home" }) };
  const signIn = { pathname: "/account/sign-in" as const, params: authParams };
  const signUp = { pathname: "/account/sign-up" as const, params: authParams };
  const tripReturnLabel = params.next === "budget" ? "Về sổ chi" : params.next === "trip" ? "Về chuyến đi" : undefined;
  const back = tripReturnLabel && destination
    ? { href: destination, label: tripReturnLabel }
    : fromHome || pendingInvite
      ? { href: "/" as const, label: "Về Tổng quan" }
      : { href: "/account" as const, label: "Về trang cá nhân" };
  const [form, setForm] = useState<Form>(blankForm);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");
  const [result, setResult] = useState<Result>();
  const [consent, setConsent] = useState(false);
  const [consentError, setConsentError] = useState(false);
  const [socialNotice, setSocialNotice] = useState<string>();
  const score = passwordScore(form.password);

  function requestCode() {
    if (registration && !sent) {
      const nextErrors = checkFields(form);
      setErrors(nextErrors);
      setConsentError(!consent);
      if (Object.keys(nextErrors).length || !consent) return;
      setForm(blankForm);
    }
    setCode("");
    setResult(undefined);
    setSent(true);
  }

  return (
    <PreviewLayout
      title={registration ? "Đăng ký TravelGo" : "Đăng nhập TravelGo"}
      subtitle={registration ? "Bắt đầu hành trình phiêu lưu mới cùng chúng tôi" : "Khám phá thế giới theo cách của bạn"}
      backHref={registration ? signIn : back.href}
      backLabel={registration ? "Về đăng nhập" : back.label}
      dismissBack={!registration}
      onBack={!registration && pendingInvite ? () => setPendingInvite(null) : undefined}
      presentation="auth"
      hero={<View style={local.brand}>
        <View style={local.brandMark}><Text aria-hidden style={local.brandSymbol}>✧</Text></View>
        {registration && <Text style={styles.badge}>HỘ CHIẾU KHÁM PHÁ</Text>}
        <Text accessibilityRole="header" style={registration ? styles.title : styles.wordmark}>{registration ? "Đăng ký TravelGo" : "TravelGo"}</Text>
        <Text style={[styles.caption, local.caption]}>{registration ? "Bắt đầu hành trình phiêu lưu mới cùng chúng tôi" : "Khám phá thế giới theo cách của bạn"}</Text>
      </View>}
    >
      <View style={local.tabs}>
        <Link href={signIn} replace accessibilityState={{ selected: !registration }} style={StyleSheet.flatten([local.tab, !registration && local.active])}>Đăng nhập</Link>
        <Link href={signUp} replace accessibilityState={{ selected: registration }} style={StyleSheet.flatten([local.tab, registration && local.active])}>Đăng ký</Link>
      </View>
      {!registration && testSignIn}
      <View style={styles.card}>
        <Text style={[styles.badge, local.badge]}>{registration ? "Đăng ký minh họa" : "OTP minh họa"}</Text>
        {!sent && registration && <>
          <PreviewButton
            label="Điền dữ liệu mẫu"
            secondary
            onPress={() => {
              setForm({ name: "Khách Minh Họa", email: "khach@example.test", password: "Travelgo#123" });
              setErrors({});
              setConsent(true);
              setConsentError(false);
            }}
          />
          <AccountField label="Họ và tên" hint="Bắt buộc" placeholder="Nguyễn Văn A" value={form.name} error={errors.name} maxLength={120} onChangeText={(name) => setForm({ ...form, name })} />
          <AccountField label="Địa chỉ Email" hint="Bắt buộc" placeholder="ten@example.com" value={form.email} error={errors.email} maxLength={254} autoCapitalize="none" keyboardType="email-address" onChangeText={(email) => setForm({ ...form, email })} />
          <AccountField label="Mật khẩu" placeholder="Tối thiểu 8 ký tự" value={form.password} error={errors.password} maxLength={128} autoCapitalize="none" secureTextEntry onChangeText={(password) => setForm({ ...form, password })} />
          <View style={local.strength}>
            <View style={local.strengthHeader}>
              <Text style={styles.detail}>Độ mạnh mật khẩu</Text>
              <Text style={local.strengthValue}>{score === 4 ? "Mạnh" : score >= 2 ? "Trung bình" : "Yếu"}</Text>
            </View>
            <View style={local.strengthBars}>
              {[0, 1, 2, 3].map((bar) => <View key={bar} style={[local.strengthBar, bar < score && local.strengthBarActive]} />)}
            </View>
            <Text style={styles.detail}>Ít nhất 8 ký tự, bao gồm chữ hoa, chữ số và ký tự đặc biệt.</Text>
          </View>
          <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: consent }} onPress={() => { setConsent(!consent); setConsentError(false); }} style={local.consent}>
            <Text style={[local.checkbox, consent && local.checkboxChecked]}>{consent ? "✓" : ""}</Text>
            <Text style={styles.detail}>Tôi đồng ý với Điều khoản dịch vụ và Chính sách bảo mật của TravelGo.</Text>
          </Pressable>
          {consentError && <Text accessibilityRole="alert" style={styles.error}>Xác nhận điều khoản để tiếp tục minh họa.</Text>}
        </>}
        {!sent && <PreviewButton label={registration ? "Tạo tài khoản  →" : "Đăng nhập"} onPress={requestCode} />}
        {sent && <>
          <Text style={styles.text}>Mã thành công là {validCode}. Mã hết hạn là {expiredCode}. Mã khác được xem là sai.</Text>
          <AccountField label="Mã OTP minh họa" value={code} keyboardType="number-pad" maxLength={6} onChangeText={(value) => { setCode(value.replace(/\D/g, "")); setResult(undefined); }} />
          <PreviewButton label="Xác minh mã" onPress={() => setResult(code === validCode ? "verified" : code === expiredCode ? "expired" : "wrong")} />
          <PreviewButton label="Yêu cầu mã mới" secondary onPress={requestCode} />
          {result === "wrong" && <Text accessibilityRole="alert" style={styles.error}>Mã không đúng. Vui lòng thử lại.</Text>}
          {result === "expired" && <Text accessibilityRole="alert" style={styles.error}>Mã đã hết hạn. Hãy yêu cầu mã mới.</Text>}
          {result === "verified" && <Text accessibilityRole="alert" style={styles.success}>Xác minh minh họa thành công. Không có tài khoản hay phiên đăng nhập được tạo.</Text>}
        </>}
        <Text style={styles.detail}>Chỉ dùng dữ liệu mẫu. Luồng này không gửi SMS.</Text>
        {!sent && registration && <>
          <Text style={local.or}>Hoặc đăng ký nhanh với</Text>
          <View style={local.socialRow}>
            <PreviewButton label="Google · minh họa" secondary onPress={() => setSocialNotice("Đăng ký bằng Google chỉ có trong bản thiết kế.")} />
            <PreviewButton label="Apple · minh họa" secondary onPress={() => setSocialNotice("Đăng ký bằng Apple chỉ có trong bản thiết kế.")} />
          </View>
          {socialNotice && <Text accessibilityRole="alert" style={styles.detail}>{socialNotice}</Text>}
        </>}
        {registration && <Link href={signIn} replace style={styles.link}>{result === "verified" ? "Hoàn tất minh họa" : "Đã có tài khoản?  Đăng nhập ngay  ›"}</Link>}
      </View>
      {!registration && <Link href={signUp} replace style={styles.link}>Chưa có tài khoản? Đăng ký ngay ›</Link>}
    </PreviewLayout>
  );
}

const local = StyleSheet.create({
  brand: { alignItems: "center", gap: 10, paddingBottom: 4 },
  brandMark: { width: 76, height: 76, borderRadius: 38, backgroundColor: stitchColors.low, alignItems: "center", justifyContent: "center" },
  brandSymbol: { color: stitchColors.primary, fontSize: 42, lineHeight: 50 },
  caption: { textAlign: "center" },
  badge: { alignSelf: "flex-start" },
  tabs: { flexDirection: "row", backgroundColor: stitchColors.high, borderRadius: 26, padding: 4, gap: 4 },
  tab: { flex: 1, minHeight: 44, textAlign: "center", paddingVertical: 12, paddingHorizontal: 6, borderRadius: 22, overflow: "hidden", color: stitchColors.ink, fontSize: 14, fontWeight: "800" },
  active: { color: stitchColors.card, backgroundColor: stitchColors.primary },
  strength: { gap: 8, padding: 14, borderRadius: 22, backgroundColor: stitchColors.low },
  strengthHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  strengthValue: { color: stitchColors.primary, fontSize: 12, fontWeight: "800" },
  strengthBars: { flexDirection: "row", gap: 5 },
  strengthBar: { flex: 1, height: 5, borderRadius: 4, backgroundColor: stitchColors.high },
  strengthBarActive: { backgroundColor: stitchColors.primary },
  consent: { flexDirection: "row", alignItems: "flex-start", gap: 8, marginTop: 4 },
  checkbox: { width: 22, height: 22, borderRadius: 6, borderWidth: 1, borderColor: stitchColors.muted, color: stitchColors.card, textAlign: "center", lineHeight: 20 },
  checkboxChecked: { backgroundColor: stitchColors.primary, borderColor: stitchColors.primary },
  or: { color: stitchColors.muted, fontSize: 12, fontWeight: "700", textAlign: "center", marginTop: 4 },
  socialRow: { flexDirection: "row", gap: 8 },
});
