import { Link } from "expo-router";
import { useState, type ReactNode } from "react";
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from "react-native";

import { PreviewButton, PreviewLayout, previewStyles as styles, stitchColors } from "./PreviewLayout";

const validCode = "123456";
const expiredCode = "111111";
type Form = { name: string; email: string; password: string };
type FieldErrors = Partial<Record<keyof Form, string>>;
type Result = "wrong" | "expired" | "verified";

const blankForm = { name: "", email: "", password: "" };

function passwordStrength(value: string) {
  const score = [value.length >= 8, /[A-Z]/.test(value), /\d/.test(value), /[^a-zA-Z0-9\s]/.test(value)].filter(Boolean).length;
  return score >= 4 ? "Mạnh" : score >= 2 ? "Trung bình" : "Yếu";
}

function checkFields(form: Form): FieldErrors {
  const errors: FieldErrors = {};
  if (!form.name.trim()) errors.name = "Nhập họ và tên.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errors.email = "Nhập email mẫu đúng định dạng.";
  if (form.password.length < 8 || !/[A-Z]/.test(form.password) || !/\d/.test(form.password) || !/[^a-zA-Z0-9\s]/.test(form.password)) {
    errors.password = "Dùng ít nhất 8 ký tự gồm chữ hoa, số và ký tự đặc biệt.";
  }
  return errors;
}

function Field({ label, error, ...input }: TextInputProps & { label: string; error?: string }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput accessibilityLabel={label} placeholderTextColor="#55646b" autoCorrect={false} style={styles.input} {...input} />
      {error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
    </View>
  );
}

export function OtpPreview({ registration = false, testSignIn }: { registration?: boolean; testSignIn?: ReactNode }) {
  const [form, setForm] = useState<Form>(blankForm);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");
  const [result, setResult] = useState<Result>();
  const [consent, setConsent] = useState(false);

  function requestCode() {
    if (registration && !sent) {
      const nextErrors = checkFields(form);
      setErrors(nextErrors);
      if (Object.keys(nextErrors).length) return;
      setForm(blankForm);
    }
    setCode("");
    setResult(undefined);
    setSent(true);
  }

  return (
    <PreviewLayout
      title={registration ? "Đăng ký TravelGo" : "Đăng nhập TravelGo"}
      subtitle="Trải nghiệm xác minh OTP với dữ liệu mẫu."
      backHref={registration ? "/account/sign-in" : "/account"}
      backLabel={registration ? "Về đăng nhập" : "Về trang cá nhân"}
      presentation="auth"
      notice="Minh họa"
    >
      <View style={local.tabs}>
        <Link href="/account/sign-in" replace accessibilityState={{ selected: !registration }} style={StyleSheet.flatten([local.tab, !registration && local.active])}>Đăng nhập</Link>
        <Link href="/account/sign-up" replace accessibilityState={{ selected: registration }} style={StyleSheet.flatten([local.tab, registration && local.active])}>Đăng ký</Link>
      </View>
      <View style={styles.card}>
        {!sent && registration && <>
          <PreviewButton
            label="Điền dữ liệu mẫu"
            secondary
            onPress={() => {
              setForm({ name: "Khách Minh Họa", email: "khach@example.test", password: "Travelgo#123" });
              setErrors({});
              setConsent(true);
            }}
          />
          <Field label="Họ và tên" value={form.name} error={errors.name} maxLength={120} onChangeText={(name) => setForm({ ...form, name })} />
          <Field label="Địa chỉ Email" placeholder="ten@example.com" value={form.email} error={errors.email} maxLength={254} autoCapitalize="none" keyboardType="email-address" onChangeText={(email) => setForm({ ...form, email })} />
          <Field label="Mật khẩu" placeholder="Tối thiểu 8 ký tự" value={form.password} error={errors.password} maxLength={128} autoCapitalize="none" secureTextEntry onChangeText={(password) => setForm({ ...form, password })} />
          <View style={local.strength}>
            <View style={local.strengthHeader}>
              <Text style={styles.detail}>Độ mạnh mật khẩu</Text>
              <Text style={local.strengthValue}>{passwordStrength(form.password)}</Text>
            </View>
            <View style={local.strengthBars}>
              {[0, 1, 2, 3].map((bar) => <View key={bar} style={[local.strengthBar, form.password.length >= (bar + 1) * 3 && local.strengthBarActive]} />)}
            </View>
          </View>
          <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: consent }} onPress={() => setConsent(!consent)} style={local.consent}>
            <Text style={[local.checkbox, consent && local.checkboxChecked]}>{consent ? "✓" : ""}</Text>
            <Text style={styles.detail}>Tôi đồng ý với Điều khoản và Chính sách bảo mật.</Text>
          </Pressable>
        </>}
        {!sent && <PreviewButton label={registration ? "Tạo tài khoản  →" : "Đăng nhập"} onPress={requestCode} />}
        {sent && <>
          <Text style={styles.text}>Mã thành công là {validCode}. Mã hết hạn là {expiredCode}. Mã khác được xem là sai.</Text>
          <Field label="Mã OTP minh họa" value={code} keyboardType="number-pad" maxLength={6} onChangeText={(value) => { setCode(value.replace(/\D/g, "")); setResult(undefined); }} />
          <PreviewButton label="Xác minh mã" onPress={() => setResult(code === validCode ? "verified" : code === expiredCode ? "expired" : "wrong")} />
          <PreviewButton label="Yêu cầu mã mới" secondary onPress={requestCode} />
          {result === "wrong" && <Text accessibilityRole="alert" style={styles.error}>Mã không đúng. Vui lòng thử lại.</Text>}
          {result === "expired" && <Text accessibilityRole="alert" style={styles.error}>Mã đã hết hạn. Hãy yêu cầu mã mới.</Text>}
          {result === "verified" && <Text accessibilityRole="alert" style={styles.success}>Xác minh minh họa thành công. Không có tài khoản hay phiên đăng nhập được tạo.</Text>}
        </>}
        <Text style={styles.detail}>Chỉ dùng dữ liệu mẫu. Luồng này không gửi SMS.</Text>
        {!sent && registration && <>
          <Text style={local.or}>Hoặc tiếp tục với</Text>
          <View style={local.socialRow}>
            <PreviewButton label="Google · minh họa" secondary onPress={() => undefined} />
            <PreviewButton label="Apple · minh họa" secondary onPress={() => undefined} />
          </View>
        </>}
        {registration && <Link href="/account/sign-in" replace style={styles.link}>{result === "verified" ? "Hoàn tất minh họa" : "Đã có tài khoản?  Đăng nhập ngay  ›"}</Link>}
      </View>
      {testSignIn}
    </PreviewLayout>
  );
}

const local = StyleSheet.create({
  tabs: { flexDirection: "row", backgroundColor: stitchColors.high, borderRadius: 26, padding: 4, gap: 4 },
  tab: { flex: 1, minHeight: 44, textAlign: "center", paddingVertical: 12, paddingHorizontal: 6, borderRadius: 22, overflow: "hidden", color: stitchColors.ink, fontSize: 14, fontWeight: "800" },
  active: { color: stitchColors.card, backgroundColor: stitchColors.primary },
  strength: { gap: 8, marginTop: -4 },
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
