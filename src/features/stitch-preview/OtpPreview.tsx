import { Link } from "expo-router";
import { useState, type ReactNode } from "react";
import { StyleSheet, Text, TextInput, View, type TextInputProps } from "react-native";

import { PreviewButton, PreviewLayout, previewStyles as styles, stitchColors } from "./PreviewLayout";

const validCode = "123456";
const expiredCode = "111111";
type Form = { name: string; email: string; password: string };
type FieldErrors = Partial<Record<keyof Form, string>>;
type Result = "wrong" | "expired" | "verified";

const blankForm = { name: "", email: "", password: "" };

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
            }}
          />
          <Field label="Họ và tên" value={form.name} error={errors.name} maxLength={120} onChangeText={(name) => setForm({ ...form, name })} />
          <Field label="Địa chỉ email" value={form.email} error={errors.email} maxLength={254} autoCapitalize="none" keyboardType="email-address" onChangeText={(email) => setForm({ ...form, email })} />
          <Field label="Mật khẩu mẫu" value={form.password} error={errors.password} maxLength={128} autoCapitalize="none" secureTextEntry onChangeText={(password) => setForm({ ...form, password })} />
        </>}
        {!sent && <PreviewButton label="Gửi mã minh họa" onPress={requestCode} />}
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
        {registration && <Link href="/account/sign-in" replace style={styles.link}>{result === "verified" ? "Hoàn tất minh họa" : "Hủy và về đăng nhập"}</Link>}
      </View>
      {testSignIn}
    </PreviewLayout>
  );
}

const local = StyleSheet.create({
  tabs: { flexDirection: "row", backgroundColor: stitchColors.high, borderRadius: 26, padding: 4, gap: 4 },
  tab: { flex: 1, minHeight: 44, textAlign: "center", paddingVertical: 12, paddingHorizontal: 6, borderRadius: 22, overflow: "hidden", color: stitchColors.ink, fontSize: 14, fontWeight: "800" },
  active: { color: stitchColors.card, backgroundColor: stitchColors.primary },
});
