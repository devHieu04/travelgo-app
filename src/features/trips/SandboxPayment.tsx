import * as Clipboard from "expo-clipboard";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { Text, View } from "react-native";

import { useSession } from "@/features/account/SessionProvider";
import { PreviewButton, previewStyles as styles } from "@/features/stitch-preview/PreviewLayout";

type Transfer = { tripId: string; fromMemberId: string; toMemberId: string; amount: number };
type Payment = {
  id: string;
  account: string;
  code: string;
  expiresAt: string;
  status: "pending" | "paid" | "expired";
  settlementId: string | null;
};

export function SandboxPayment(props: Transfer) {
  const [attempt, setAttempt] = useState(0);
  return <RequestPayment key={attempt} {...props} retry={() => setAttempt(value => value + 1)} />;
}

function RequestPayment({ tripId, fromMemberId, toMemberId, amount, retry }: Transfer & { retry: () => void }) {
  const { tripRequest } = useSession();
  const router = useRouter();
  const [payment, setPayment] = useState<Payment>();
  const [error, setError] = useState<string>();

  const [copied, setCopied] = useState<string>();
  const path = `/trips/${tripId}/sepay`;

  useFocusEffect(useCallback(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    async function check(id?: string) {
      try {
        const result = id
          ? await tripRequest<Payment>(`${path}/${id}`)
          : await tripRequest<Payment>(path, "POST", { fromMemberId, toMemberId, amount });
        if (!active) return;
        setPayment(result);
        setError(undefined);
        if (result.status === "paid" && result.settlementId) {
          router.replace({ pathname: "/trip/receipt", params: { tripId, settlementId: result.settlementId } });
        } else if (result.status === "pending") {
          timer = setTimeout(() => void check(result.id), 4000);
        }
      } catch (failure) {
        if (active) setError(failure instanceof Error ? failure.message : "Chưa kiểm tra được giao dịch.");
      }
    }
    void check();
    return () => { active = false; clearTimeout(timer); };
  }, [tripRequest, path, tripId, router, fromMemberId, toMemberId, amount]));

  return <View style={styles.card}>
    <Text style={styles.label}>Chỉ mô phỏng · Không chuyển tiền thật</Text>
    {error ? <>
      <Text accessibilityRole="alert" style={styles.error}>{error}</Text>
      <PreviewButton label="Thử lại" onPress={retry} />
    </> : payment?.status === "expired" ? <>
      <Text style={styles.text}>Mã đã hết hạn.</Text>
      <PreviewButton label="Tạo mã mới" onPress={retry} />
    </> : payment ? <>
      <Text style={styles.text}>Trong SePay Test Mode, chọn Mô phỏng giao dịch → Tiền vào. Nhập đúng số tiền ở trên và nội dung bên dưới.</Text>
      <Text selectable style={styles.detail}>Tài khoản thử nghiệm · {payment.account}</Text>
      <Text selectable style={styles.label}>{payment.code}</Text>
      <PreviewButton secondary label={copied === payment.code ? "Đã sao chép" : "Sao chép nội dung"} onPress={async () => {
        try {
          if (await Clipboard.setStringAsync(payment.code)) setCopied(payment.code);
        } catch { setError("Không sao chép được mã. Hãy chọn mã để sao chép thủ công."); }
      }} />
      <Text style={styles.detail}>Đang chờ SePay xác nhận đến {new Date(payment.expiresAt).toLocaleTimeString("vi-VN")}. Biên lai sẽ tự mở khi khớp công nợ.</Text>
    </> : <Text style={styles.text}>Đang tạo mã thử nghiệm…</Text>}
  </View>;
}
