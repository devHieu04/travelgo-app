import * as Clipboard from "expo-clipboard";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import QRCode from "react-native-qrcode-svg";

import { useSession, type BankAccount } from "@/features/account/SessionProvider";
import { PreviewButton, PreviewLayout, previewStyles, stitchColors } from "@/features/stitch-preview/PreviewLayout";
import { InternalLink } from "@/features/stitch-preview/InternalLink";
import { TripPageState } from "@/features/trips/TripPageState";
import { formatVnd, type Budget, type Settlement, type TripDetail } from "@/features/trips/tripTypes";
import { useTripData } from "@/features/trips/useTripData";
import { SandboxPayment } from "@/features/trips/SandboxPayment";
import { newId } from "@/lib/id";
import { bankName, buildVietQr, transferNote } from "@/lib/vietqr";

/**
 * FE-09: VietQR chuyển khoản trả nợ cho người nhận. Người trả quét bằng app
 * ngân hàng, chuyển xong thì bấm "Tôi đã chuyển khoản" để ghi vào sổ chi.
 */
export default function SettlementScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ tripId?: string; from?: string; to?: string; amount?: string }>();
  const { tripId, from, to } = params;
  const amount = Number(params.amount);
  const { authenticated, tripRequest } = useSession();
  const trip = useTripData<TripDetail>(tripId);
  const budget = useTripData<Budget>(tripId, "/budget");
  const sandbox = budget.data?.sepaySandbox;
  const manual = !!budget.data && !sandbox && !budget.error;
  const [payee, setPayee] = useState<{ displayName: string; bank: BankAccount | null }>();
  const [payeeError, setPayeeError] = useState<string>();
  const [settlementId] = useState(newId);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [copied, setCopied] = useState(false);
  const backHref = tripId ? { pathname: "/trip/budget" as const, params: { tripId } } : ("/trips" as const);
  const valid = !!tripId && !!from && !!to && Number.isSafeInteger(amount) && amount > 0;

  useEffect(() => {
    if (!manual || !valid || !authenticated) return;
    let active = true;
    tripRequest<{ displayName: string; bank: BankAccount | null }>(`/trips/${tripId}/members/${to}/payee`)
      .then((value) => { if (active) setPayee(value); })
      .catch((failure: unknown) => { if (active) setPayeeError(failure instanceof Error ? failure.message : "Chưa đọc được người nhận."); });
    return () => { active = false; };
  }, [manual, valid, authenticated, tripId, to, tripRequest]);

  const data = trip.data;
  const nameOf = (id?: string) => data?.members.find((m) => m.id === id)?.displayName ?? "Thành viên";
  const me = data?.currentMemberId;
  const canRecord = data && (data.membershipRole === "owner" || me === from || me === to);
  const note = `TG ${nameOf(from)} tra ${nameOf(to)}`;
  const qr = payee?.bank && valid ? buildVietQr({ bin: payee.bank.bin, accountNumber: payee.bank.accountNumber, amount, note }) : undefined;

  async function confirmPaid() {
    if (!valid || busy) return;
    setBusy(true);
    setError(undefined);
    try {
      const saved = await tripRequest<Settlement>(`/trips/${tripId}/settlements`, "POST", {
        id: settlementId, fromMemberId: from, toMemberId: to, amount, note: payee?.bank ? "Chuyển khoản VietQR" : "Đã trả",
      });
      router.replace({ pathname: "/trip/receipt", params: { tripId: tripId!, settlementId: saved.id } });
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Chưa ghi nhận được.");
      setBusy(false);
    }
  }

  return (
    <PreviewLayout title={sandbox ? "SePay Sandbox" : manual ? "Quét mã VietQR chuyển khoản" : "Quyết toán"} subtitle={data?.title ?? "Quyết toán"} backHref={backHref} backLabel="Về sổ chi" presentation="payment">
      <TripPageState authenticated={authenticated} tripId={tripId} screen="budget" loading={trip.loading || budget.loading} error={trip.error ?? budget.error} reload={() => void Promise.all([trip.reload(), budget.reload()])} />
      {!valid && <Text accessibilityRole="alert" style={previewStyles.error}>Thiếu thông tin khoản cần trả. Mở lại từ sổ chi.</Text>}
      {valid && data && <>
        <View style={styles.total}>
          <Text style={previewStyles.detail}>{nameOf(from)} trả {nameOf(to)}</Text>
          <Text style={styles.amount}>{formatVnd(amount)}</Text>
        </View>
        {sandbox && <SandboxPayment key={[tripId,from,to,amount].join("-")} tripId={tripId} fromMemberId={from} toMemberId={to} amount={amount} />}
        {manual && <>
        <View style={[previewStyles.card, styles.qrCard]}>
          {payeeError && <Text accessibilityRole="alert" style={previewStyles.error}>{payeeError}</Text>}
          {!payee && !payeeError && <Text style={previewStyles.text}>Đang tải tài khoản người nhận…</Text>}
          {payee && !payee.bank && <>
            <Text style={previewStyles.label}>{payee.displayName} chưa thêm tài khoản nhận tiền</Text>
            <Text style={previewStyles.detail}>Nhờ {payee.displayName} thêm ngân hàng ở Tài khoản › Sửa hồ sơ, hoặc chuyển theo cách khác rồi bấm “Tôi đã chuyển khoản”.</Text>
            {me === to && <InternalLink href="/account/edit" style={previewStyles.link}>Thêm tài khoản nhận tiền của bạn ›</InternalLink>}
          </>}
          {qr && payee?.bank && <>
            <Text accessibilityRole="header" style={previewStyles.label}>Quét bằng app ngân hàng</Text>
            <View style={styles.qrFrame} accessible accessibilityLabel={`Mã VietQR chuyển ${formatVnd(amount)} cho ${payee.bank.accountName}`}>
              <QRCode value={qr} size={216} />
            </View>
            <View style={styles.info}>
              <Row label="Ngân hàng" value={bankName(payee.bank.bin)} />
              <Row label="Số tài khoản" value={payee.bank.accountNumber} />
              <Row label="Chủ tài khoản" value={payee.bank.accountName} />
              <Row label="Nội dung" value={transferNote(note)} />
            </View>
            <PreviewButton label={copied ? "Đã sao chép số tài khoản" : "Sao chép số tài khoản"} secondary onPress={() => { void Clipboard.setStringAsync(payee.bank!.accountNumber); setCopied(true); }} />
          </>}
        </View>
        <View style={previewStyles.card}>
          <Text style={previewStyles.detail}>TravelGo không thực hiện chuyển tiền và không kiểm tra giao dịch với ngân hàng. Sau khi chuyển xong, bấm xác nhận để ghi vào sổ chi của nhóm.</Text>
          {canRecord
            ? <PreviewButton label={busy ? "Đang ghi nhận…" : "Tôi đã chuyển khoản"} disabled={busy} onPress={() => void confirmPaid()} />
            : <Text style={previewStyles.text}>Chỉ {nameOf(from)}, {nameOf(to)} hoặc chủ chuyến ghi nhận được khoản này.</Text>}
          {error && <Text accessibilityRole="alert" style={previewStyles.error}>{error}</Text>}
        </View>
        </>}
      </>}
    </PreviewLayout>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return <View style={styles.row}>
    <Text style={previewStyles.detail}>{label}</Text>
    <Text selectable style={previewStyles.label}>{value}</Text>
  </View>;
}

const styles = StyleSheet.create({
  amount: { color: "#006259", fontSize: 38, fontWeight: "800", textAlign: "center" },
  total: { alignItems: "center", gap: 4, padding: 16, borderRadius: 22, backgroundColor: stitchColors.mint },
  qrCard: { alignItems: "center", paddingVertical: 22, backgroundColor: "#f6f6ff" },
  qrFrame: { padding: 12, borderRadius: 18, backgroundColor: "white" },
  info: { alignSelf: "stretch", gap: 8 },
  row: { flexDirection: "row", justifyContent: "space-between", gap: 12, flexWrap: "wrap" },
});
