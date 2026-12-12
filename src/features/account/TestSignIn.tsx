import { useState } from "react";
import { Text, View } from "react-native";

import { PreviewButton, previewStyles as styles } from "@/features/stitch-preview/PreviewLayout";
import { AccountField } from "./AccountField";
import { testSignInEnabled } from "./testAuthApi";
import { useTestSession } from "./TestSessionProvider";

export function TestSignIn() {
  const { signIn } = useTestSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  if (!testSignInEnabled) return null;

  async function act() {
    if (busy) return;
    setError(undefined);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || !password) {
      setError("Nhập địa chỉ email và mật khẩu của tài khoản thử nghiệm.");
      return;
    }
    setBusy(true);
    try {
      await signIn({ email: email.trim(), password });
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Chưa thể xử lý phiên kiểm thử.");
    } finally {
      setPassword("");
      setBusy(false);
    }
  }

  return (
    <View style={styles.card}>
      <Text accessibilityRole="header" style={styles.label}>Đăng nhập bằng tài khoản thử nghiệm</Text>
      <Text style={styles.detail}>Dùng tài khoản được cấp riêng cho môi trường kiểm thử.</Text>
      <AccountField label="Địa chỉ Email" accessibilityLabel="Email thử nghiệm" placeholder="ten@example.com" value={email} editable={!busy} maxLength={254} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="username" />
      <AccountField label="Mật khẩu" accessibilityLabel="Mật khẩu thử nghiệm" placeholder="••••••••" value={password} editable={!busy} maxLength={128} onChangeText={setPassword} autoCapitalize="none" autoComplete="current-password" secureTextEntry returnKeyType="go" onSubmitEditing={() => void act()} />
      {error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
      <PreviewButton label={busy ? "Đang xử lý…" : "Đăng nhập thử nghiệm"} onPress={() => void act()} disabled={busy} />
    </View>
  );
}
