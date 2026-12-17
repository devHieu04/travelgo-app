import { Link, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { AccountField } from "@/features/account/AccountField";
import { accountContinuation } from "@/features/account/accountContinuation";
import { useSession } from "@/features/account/SessionProvider";
import { PreviewButton, PreviewLayout, previewStyles as styles, stitchColors } from "@/features/stitch-preview/PreviewLayout";
import { ApiError } from "@/lib/api";

/** "0901 234 567" -> "0901234567"; giữ dấu + đầu số. */
function compactPhone(value: string) {
  return value.replace(/[^\d+]/g, "");
}

function looksLikeVnMobile(value: string) {
  return /^(?:\+?84|0)[35789]\d{8}$/.test(compactPhone(value));
}

/**
 * FE-01 / FE-02: đăng nhập hoặc đăng ký bằng số điện thoại và mã OTP 6 số.
 * Số chưa có tài khoản khi đăng nhập thì hỏi thêm tên (server trả PROFILE_REQUIRED).
 */
export function PhoneOtpForm({ registration = false }: { registration?: boolean }) {
  const routeParams = useLocalSearchParams();
  const { params, destination } = accountContinuation(routeParams);
  const { pendingInvite, setPendingInvite, requestOtp, verifyOtp } = useSession();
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

  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [consent, setConsent] = useState(false);
  const [zalo, setZalo] = useState(false);
  const [sentTo, setSentTo] = useState<string>();
  const [code, setCode] = useState("");
  const [needName, setNeedName] = useState(registration);
  const [resendAt, setResendAt] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [fieldErrors, setFieldErrors] = useState<{ phone?: string; name?: string; consent?: string }>({});

  useEffect(() => {
    if (!sentTo || resendAt <= now) return;
    const timer = setTimeout(() => setNow(Date.now()), 1000);
    return () => clearTimeout(timer);
  }, [sentTo, resendAt, now]);
  const waitSeconds = Math.max(0, Math.ceil((resendAt - now) / 1000));

  async function sendCode() {
    const errors: typeof fieldErrors = {};
    if (!looksLikeVnMobile(phone)) errors.phone = "Nhập số di động Việt Nam, ví dụ 0901 234 567.";
    if (registration && !name.trim()) errors.name = "Nhập họ và tên.";
    if (registration && !consent) errors.consent = "Đồng ý điều khoản để tạo tài khoản.";
    setFieldErrors(errors);
    if (Object.keys(errors).length || busy) return;
    setBusy(true);
    setError(undefined);
    try {
      const sent = await requestOtp(compactPhone(phone));
      setZalo(sent.channel === "zalo");
      setSentTo(sent.phone);
      setCode("");
      setResendAt(Date.now() + sent.resendAfterSeconds * 1000);
      setNow(Date.now());
    } catch (failure) {
      if (failure instanceof ApiError && failure.code === "OTP_RESEND_TOO_SOON" && typeof failure.details.retryAfterSeconds === "number") {
        setSentTo(compactPhone(phone));
        setResendAt(Date.now() + failure.details.retryAfterSeconds * 1000);
        setNow(Date.now());
      }
      setError(failure instanceof Error ? failure.message : "Chưa gửi được mã.");
    } finally {
      setBusy(false);
    }
  }

  async function confirm() {
    if (!sentTo || busy) return;
    if (!/^\d{6}$/.test(code)) {
      setError("Mã gồm 6 chữ số.");
      return;
    }
    if (needName && !consent) { setError("Cần đồng ý điều khoản để tạo tài khoản."); return; }
    if (needName && !name.trim()) {
      setFieldErrors({ name: "Nhập họ và tên để tạo tài khoản." });
      return;
    }
    setBusy(true);
    setError(undefined);
    try {
      // Thành công thì SessionProvider lưu phiên; màn đăng nhập tự chuyển tiếp.
      await verifyOtp(sentTo, code, needName ? name.trim() : undefined, consent);
    } catch (failure) {
      if (failure instanceof ApiError) {
        if (failure.code === "PROFILE_REQUIRED") {
          setNeedName(true);
          setError("Số này chưa có tài khoản. Nhập họ và tên để tạo tài khoản mới.");
        } else if (failure.code === "OTP_INVALID" && typeof failure.details.remainingAttempts === "number") {
          setError(failure.details.remainingAttempts > 0
            ? `Mã không đúng. Còn ${failure.details.remainingAttempts} lần thử.`
            : "Mã không đúng. Hãy gửi lại mã mới.");
        } else setError(failure.message);
      } else setError("Chưa xác minh được mã. Hãy thử lại.");
    } finally {
      setBusy(false);
    }
  }

  const title = registration ? "Đăng ký TravelGo" : "Đăng nhập TravelGo";
  const subtitle = registration ? "Bắt đầu hành trình phiêu lưu mới cùng chúng tôi" : "Khám phá thế giới theo cách của bạn";

  return (
    <PreviewLayout
      title={title}
      subtitle={subtitle}
      backHref={registration ? signIn : back.href}
      backLabel={registration ? "Về đăng nhập" : back.label}
      dismissBack={!registration}
      onBack={!registration && pendingInvite ? () => setPendingInvite(null) : undefined}
      presentation="auth"
      hero={<View style={local.brand}>
        <View style={local.brandMark}><Text aria-hidden style={local.brandSymbol}>✧</Text></View>
        {registration && <Text style={styles.badge}>HỘ CHIẾU KHÁM PHÁ</Text>}
        <Text accessibilityRole="header" style={registration ? styles.title : styles.wordmark}>{registration ? "Đăng ký TravelGo" : "TravelGo"}</Text>
        <Text style={[styles.caption, local.caption]}>{subtitle}</Text>
      </View>}
    >
      <View style={local.tabs}>
        <Link href={signIn} replace accessibilityRole="tab" accessibilityState={{ selected: !registration }} style={StyleSheet.flatten([local.tab, !registration && local.active])}>Đăng nhập</Link>
        <Link href={signUp} replace accessibilityRole="tab" accessibilityState={{ selected: registration }} style={StyleSheet.flatten([local.tab, registration && local.active])}>Đăng ký</Link>
      </View>
      <View style={styles.card}>
        {!sentTo ? <>
          {registration && <AccountField label="Họ và tên" hint="Bắt buộc" placeholder="Nguyễn Văn A" value={name} error={fieldErrors.name} maxLength={100} autoComplete="name" textContentType="name" onChangeText={setName} />}
          <AccountField
            label="Số điện thoại"
            hint="Nhận mã xác minh"
            placeholder="0901 234 567"
            value={phone}
            error={fieldErrors.phone}
            maxLength={16}
            keyboardType="phone-pad"
            autoComplete="tel"
            textContentType="telephoneNumber"
            onChangeText={(v) => { setPhone(v); setFieldErrors(e => ({ ...e, phone: undefined })); setError(undefined); }}
            onSubmitEditing={() => void sendCode()}
          />
          {registration && <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: consent }} onPress={() => { setConsent(!consent); setFieldErrors((e) => ({ ...e, consent: undefined })); }} style={local.consent}>
            <Text style={[local.checkbox, consent && local.checkboxChecked]}>{consent ? "✓" : ""}</Text>
            <Text style={styles.detail}>Tôi đồng ý với Điều khoản dịch vụ và Chính sách bảo mật của TravelGo.</Text>
          </Pressable>}
          {fieldErrors.consent && <Text accessibilityRole="alert" style={styles.error}>{fieldErrors.consent}</Text>}
          <PreviewButton label={busy ? "Đang gửi mã…" : registration ? "Nhận mã xác minh  →" : "Gửi mã đăng nhập"} disabled={busy} onPress={() => void sendCode()} />
        </> : <>
          <Text style={styles.text}>Mã 6 số đã gửi {zalo ? "qua Zalo tới" : "tới"} <Text style={local.strong}>{sentTo.replace(/^\+84/, "0")}</Text>.</Text>
          <AccountField
            label="Mã xác minh"
            value={code}
            keyboardType="number-pad"
            maxLength={6}
            autoComplete="one-time-code"
            textContentType="oneTimeCode"
            onChangeText={(value) => { setCode(value.replace(/\D/g, "")); setError(undefined); }}
            onSubmitEditing={() => void confirm()}
          />
          {needName && !registration && <AccountField label="Họ và tên" hint="Tạo tài khoản mới" placeholder="Nguyễn Văn A" value={name} error={fieldErrors.name} maxLength={100} onChangeText={setName} />}
          {needName && !registration && <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: consent }} onPress={() => { setConsent(!consent); setFieldErrors((e) => ({ ...e, consent: undefined })); }} style={local.consent}>
            <Text style={[local.checkbox, consent && local.checkboxChecked]}>{consent ? "✓" : ""}</Text>
            <Text style={styles.detail}>Tôi đồng ý với Điều khoản dịch vụ và Chính sách bảo mật của TravelGo.</Text>
          </Pressable>}
          {fieldErrors.consent && <Text accessibilityRole="alert" style={styles.error}>{fieldErrors.consent}</Text>}
          <PreviewButton label={busy ? "Đang xác minh…" : needName && !registration ? "Tạo tài khoản và đăng nhập" : "Xác minh"} disabled={busy || code.length !== 6} onPress={() => void confirm()} />
          <PreviewButton label={waitSeconds > 0 ? `Gửi lại mã sau ${waitSeconds} giây` : "Gửi lại mã"} secondary disabled={busy || waitSeconds > 0} onPress={() => void sendCode()} />
          <Pressable accessibilityRole="button" onPress={() => { setSentTo(undefined); setCode(""); setNeedName(registration); setConsent(false); setError(undefined); }}>
            <Text style={styles.link}>Đổi số điện thoại</Text>
          </Pressable>
        </>}
        {error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
        {registration && <Link href={signIn} replace style={styles.link}>Đã có tài khoản?  Đăng nhập ngay  ›</Link>}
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
  strong: { fontWeight: "800" },
  tabs: { flexDirection: "row", backgroundColor: stitchColors.high, borderRadius: 26, padding: 4, gap: 4 },
  tab: { flex: 1, minHeight: 44, textAlign: "center", paddingVertical: 12, paddingHorizontal: 6, borderRadius: 22, overflow: "hidden", color: stitchColors.ink, fontSize: 14, fontWeight: "800" },
  active: { color: stitchColors.card, backgroundColor: stitchColors.primary },
  consent: { flexDirection: "row", alignItems: "flex-start", gap: 8, marginTop: 4 },
  checkbox: { width: 22, height: 22, borderRadius: 6, borderWidth: 1, borderColor: stitchColors.muted, color: stitchColors.card, textAlign: "center", lineHeight: 20 },
  checkboxChecked: { backgroundColor: stitchColors.primary, borderColor: stitchColors.primary },
});
