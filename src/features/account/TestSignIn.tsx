import { Link, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Text, TextInput, View } from "react-native";

import { PreviewButton, previewStyles as styles } from "@/features/stitch-preview/PreviewLayout";
import { testSignInEnabled } from "./testAuthApi";
import { useTestSession } from "./TestSessionProvider";

export function TestSignIn() {
  const { authenticated, signIn, signOut, pendingInvite } = useTestSession();
  const { placeId } = useLocalSearchParams<{ placeId?: string }>();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  if (!testSignInEnabled) return null;

  async function act() {
    if (busy) return;
    setError(undefined);
    setBusy(true);
    try {
      if (authenticated) await signOut();
      else await signIn({ email: email.trim(), password });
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
      {authenticated ? <>
        <Text accessibilityRole="alert" style={styles.success}>Đã đăng nhập vào backend kiểm thử.</Text>
        {pendingInvite && <Link href="/trip" replace style={styles.link}>Tiếp tục lời mời</Link>}
        {typeof placeId === "string" && /^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i.test(placeId) && <Link href={{ pathname: "/trip", params: { placeId } }} replace style={styles.link}>Tiếp tục thêm địa điểm</Link>}
        <Link href="/account" replace style={styles.link}>Về trang cá nhân</Link>
      </> : <>
        <Text style={styles.detail}>Dùng tài khoản được cấp riêng cho môi trường kiểm thử.</Text>
        <TextInput accessibilityLabel="Email thử nghiệm" placeholder="Email thử nghiệm" style={styles.input} value={email} maxLength={254} onChangeText={setEmail} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" />
        <TextInput accessibilityLabel="Mật khẩu thử nghiệm" placeholder="Mật khẩu thử nghiệm" style={styles.input} value={password} maxLength={128} onChangeText={setPassword} autoCapitalize="none" autoCorrect={false} secureTextEntry />
      </>}
      {error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
      <PreviewButton label={busy ? "Đang xử lý…" : authenticated ? "Đăng xuất thử nghiệm" : "Đăng nhập thử nghiệm"} onPress={() => void act()} disabled={busy} />
    </View>
  );
}
