import { useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useState } from "react";
import { Text, View } from "react-native";
import { AccountField } from "@/features/account/AccountField";
import { useSession } from "@/features/account/SessionProvider";
import {
  PreviewButton,
  PreviewLayout,
  previewStyles as s,
  stitchColors,
} from "@/features/stitch-preview/PreviewLayout";
import { TripPageState } from "@/features/trips/TripPageState";
import { formatVnd as money } from "@/features/trips/tripTypes";
import { useTripData } from "@/features/trips/useTripData";
import { newId } from "@/lib/id";
import { formatVnDate, parseVnd, parseVnDate } from "@/lib/money";

const labels = {
  open: "Mở quỹ",
  due: "Đổi mức góp",
  deposit: "Báo đã góp",
  sandbox: "Góp qua SePay Sandbox",
  spend: "Chi từ quỹ",
  approve: "Xác nhận góp",
  reject: "Từ chối",
  reverse: "Đảo giao dịch",
  close: "Đóng quỹ",
};
type Action = keyof typeof labels;
type Entry = {
  id: string;
  action: Action;
  status: string;
  note: string;
  memberName: string;
  actorName: string;
  amount: number;
  createdAt: string;
  code: string | null;
  automatic: boolean;
  originalId: string | null;
  expiresAt: string | null;
};
type Fund = {
  opened: boolean;
  closed: boolean;
  deadline: string | null;
  version: number;
  owner: boolean;
  me: string;
  account: string | null;
  deposits: number;
  spent: number;
  balance: number;
  target: number;
  pending: number;
  people: {
    memberId: string;
    name: string;
    due: number;
    paid: number;
    pending: number;
    share: number;
  }[];
  entries: Entry[];
};

export default function FundScreen() {
  const { tripId } = useLocalSearchParams<{ tripId?: string }>();
  const { authenticated } = useSession();
  const fund = useTripData<Fund>(tripId, "/fund");
  const waiting = fund.data?.entries.some(
    (e) => e.action === "sandbox" && e.status === "pending",
  );
  const reload = fund.reload;
  useFocusEffect(
    useCallback(() => {
      if (!waiting) return;
      const timer = setInterval(() => void reload(), 5000);
      return () => clearInterval(timer);
    }, [waiting, reload]),
  );
  return (
    <PreviewLayout
      title="Quỹ nhóm"
      subtitle="Tiền góp và chi chung"
      backHref={{ pathname: "/trip/budget", params: { tripId } }}
      backLabel="Sổ chi"
    >
      <TripPageState
        authenticated={authenticated}
        tripId={tripId}
        screen="budget"
        loading={fund.loading}
        error={fund.error}
        reload={() => void reload()}
      />
      {fund.data && tripId && (
        <Journal
          data={fund.data}
          tripId={tripId}
          reload={reload}
          key={tripId}
        />
      )}
    </PreviewLayout>
  );
}

function Journal({
  data: f,
  tripId,
  reload,
}: {
  data: Fund;
  tripId: string;
  reload: () => Promise<void>;
}) {
  const { tripRequest } = useSession();
  const [action, setAction] = useState<Action>(f.opened ? "deposit" : "open");
  const [member, setMember] = useState(f.me);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [deadline, setDeadline] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [correction, setCorrection] = useState("");
  const [confirm, setConfirm] = useState("");
  const [retry, setRetry] = useState<{ hash: string; id: string }>();
  const choices: Action[] = !f.opened
    ? ["open"]
    : [
        "deposit",
        ...(f.account ? ["sandbox" as const] : []),
        ...(f.owner ? ["spend" as const, "due" as const] : []),
      ];
  async function submit(kind: Action, originalId?: string) {
    if (busy) return;
    const form = !originalId && kind !== "close";
    const value = form ? parseVnd(amount) : undefined;
    if (form && (value === null || (!value && kind !== "due"))) {
      setMessage("Nhập số tiền hợp lệ.");
      return;
    }
    const date = kind === "open" && deadline ? parseVnDate(deadline) : null;
    if (kind === "open" && deadline && !date) {
      setMessage("Kiểm tra lại hạn góp.");
      return;
    }
    const payload = {
      action: kind,
      originalId,
      amount: value,
      deadline: date,
      memberId:
        form && ["deposit", "sandbox", "due"].includes(kind)
          ? member
          : undefined,
      note: form
        ? note
        : kind === "reject" || kind === "reverse"
          ? correction
          : "",
      version: f.version,
    };
    const hash = JSON.stringify(payload);
    const id = retry?.hash === hash ? retry.id : newId();
    setRetry({ hash, id });
    setBusy(true);
    setMessage("");
    try {
      await tripRequest("/trips/" + tripId + "/fund", "POST", {
        ...payload,
        id,
      });
      setAmount("");
      setNote("");
      setCorrection("");
      setConfirm("");
      setRetry(undefined);
      setAction("deposit");
      setMessage("Đã cập nhật quỹ.");
      await reload();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Không lưu được.");
    } finally {
      setBusy(false);
    }
  }
  const pending = f.entries.filter((e) => e.status === "pending");
  return (
    <>
      {f.opened && (
        <View style={[s.card, { backgroundColor: stitchColors.mint }]}>
          <Text style={s.label}>
            {f.closed
              ? "Đã đóng quỹ"
              : f.balance < 0
                ? "Quỹ đang thiếu"
                : "Số dư đã xác nhận"}
          </Text>
          <Text style={s.title}>{money(f.balance)}</Text>
          <Text style={s.text}>
            Đã góp {money(f.deposits)} · Đã chi {money(f.spent)}
          </Text>
          <Text style={s.detail}>
            Mục tiêu {money(f.target)}
            {f.deadline ? " · Hạn " + formatVnDate(f.deadline) : ""} ·{" "}
            {f.pending} khoản chờ
          </Text>
        </View>
      )}
      <Text style={s.detail}>
        Chỉ ghi khoản chi dùng tiền quỹ ở đây. Khoản ứng cá nhân ghi riêng trong
        sổ chi.
      </Text>
      {message !== "" && (
        <Text
          accessibilityRole="alert"
          style={message.startsWith("Đã") ? s.success : s.error}
        >
          {message}
        </Text>
      )}
      {!f.opened && !f.owner && (
        <Text style={s.text}>Chủ chuyến chưa mở quỹ.</Text>
      )}
      {f.opened && (
        <View style={s.card}>
          <Text style={s.label}>Thành viên · Chia đều phần dư hoặc thiếu</Text>
          {f.people.map((p) => (
            <View key={p.memberId}>
              <Text style={s.label}>
                {p.name}
                {p.memberId === f.me ? " (bạn)" : ""}
              </Text>
              <Text style={s.text}>
                {money(p.paid)} / {money(p.due)} ·{" "}
                {p.paid >= p.due ? "Đủ" : p.paid ? "Góp một phần" : "Chưa đủ"}
              </Text>
              <Text style={s.detail}>
                {p.pending ? "Chờ " + money(p.pending) + " · " : ""}
                {f.closed ? "" : "Dự kiến "}
                {p.share < 0 ? "thu thêm " : "hoàn "}
                {money(Math.abs(p.share))}
              </Text>
            </View>
          ))}
        </View>
      )}
      {pending.map((e) => (
        <View key={e.id} style={s.card}>
          <Text style={s.label}>
            {e.memberName} · {money(e.amount)} đang chờ
          </Text>
          {!!e.note && <Text style={s.detail}>{e.note}</Text>}
          {e.code && (
            <>
              <Text style={s.text}>
                SePay Sandbox · Không chuyển tiền thật. Mô phỏng tiền vào tài
                khoản {f.account} trước{" "}
                {new Date(e.expiresAt!).toLocaleTimeString("vi-VN")}.
              </Text>
              <Text selectable style={s.label}>
                {e.code}
              </Text>
            </>
          )}
          {f.owner && e.action === "deposit" && (
            <PreviewButton
              label="Xác nhận đã nhận tiền"
              disabled={busy}
              onPress={() => void submit("approve", e.id)}
            />
          )}
          {f.owner && (
            <Decision
              entry={e}
              kind="reject"
              {...{
                confirm,
                setConfirm,
                correction,
                setCorrection,
                busy,
                submit,
              }}
            />
          )}
        </View>
      ))}
      {!f.closed && (f.opened || f.owner) && (
        <View style={s.card}>
          <Text style={s.label}>
            {f.opened ? "Giao dịch mới" : "Tạo quỹ cho mọi thành viên"}
          </Text>
          {choices.length > 1 && (
            <View style={s.row}>
              {choices.map((a) => (
                <PreviewButton
                  key={a}
                  label={labels[a]}
                  secondary={a !== action}
                  selected={a === action}
                  onPress={() => {
                    setAction(a);
                    setMessage("");
                    setNote("");
                    setAmount("");
                  }}
                />
              ))}
            </View>
          )}
          {f.owner && ["deposit", "sandbox", "due"].includes(action) && (
            <View style={s.row}>
              {f.people.map((p) => (
                <PreviewButton
                  key={p.memberId}
                  secondary={p.memberId !== member}
                  selected={p.memberId === member}
                  label={p.name}
                  onPress={() => setMember(p.memberId)}
                />
              ))}
            </View>
          )}
          <AccountField
            label={action === "open" ? "Mức góp mỗi người (đ)" : "Số tiền (đ)"}
            placeholder="500.000"
            value={amount}
            onChangeText={setAmount}
          />
          {action === "open" && (
            <AccountField
              label="Hạn góp (tùy chọn)"
              placeholder="DD/MM/YYYY"
              value={deadline}
              onChangeText={setDeadline}
            />
          )}
          {["spend", "deposit"].includes(action) && (
            <AccountField
              label={
                action === "deposit"
                  ? "Mã tham chiếu hoặc bằng chứng"
                  : "Nội dung chi"
              }
              maxLength={300}
              value={note}
              onChangeText={setNote}
            />
          )}
          <PreviewButton
            label={
              busy
                ? "Đang lưu…"
                : action === "sandbox"
                  ? "Tạo mã mô phỏng"
                  : action === "deposit"
                    ? "Gửi chủ chuyến xác minh"
                    : labels[action]
            }
            disabled={busy}
            onPress={() => void submit(action)}
          />
        </View>
      )}
      {f.opened && (
        <View style={s.card}>
          <Text style={s.label}>Lịch sử quỹ</Text>
          {[...f.entries].reverse().map((e) => (
            <View key={e.id} style={{ gap: 5, paddingVertical: 6 }}>
              <Text style={s.text}>
                {labels[e.action]} · {e.memberName}
                {e.amount ? " · " + money(e.amount) : ""}
              </Text>
              <Text style={s.detail}>
                {e.automatic ? "SePay Sandbox" : e.actorName} ·{" "}
                {new Date(e.createdAt).toLocaleString("vi-VN")} · #
                {e.id.slice(0, 8)}
                {e.originalId ? " ↳ #" + e.originalId.slice(0, 8) : ""}
              </Text>
              {!!e.note && <Text style={s.detail}>{e.note}</Text>}
              {e.status === "expired" && (
                <Text style={s.error}>Mã thử đã hết hạn</Text>
              )}
              {f.owner &&
                !f.closed &&
                (e.status === "approve" ||
                  (e.action === "spend" && e.status === "recorded")) && (
                  <Decision
                    entry={e}
                    kind="reverse"
                    {...{
                      confirm,
                      setConfirm,
                      correction,
                      setCorrection,
                      busy,
                      submit,
                    }}
                  />
                )}
            </View>
          ))}
        </View>
      )}
      {f.owner && f.opened && !f.closed && (
        <View style={s.card}>
          <Text style={s.detail}>
            Đóng quỹ sẽ khóa sổ và lưu phần chia đều. Không tự động chuyển tiền.
            {f.pending ? " Cần xử lý hết khoản chờ." : ""}
          </Text>
          <PreviewButton
            label={confirm === "close" ? "Xác nhận đóng vĩnh viễn" : "Đóng quỹ"}
            secondary
            disabled={busy || !!f.pending}
            onPress={() =>
              confirm === "close" ? void submit("close") : setConfirm("close")
            }
          />
        </View>
      )}
      <PreviewButton
        secondary
        label="Tải lại quỹ"
        onPress={() => void reload()}
      />
    </>
  );
}
function Decision({
  entry,
  kind,
  confirm,
  setConfirm,
  correction,
  setCorrection,
  busy,
  submit,
}: {
  entry: Entry;
  kind: "reject" | "reverse";
  confirm: string;
  setConfirm: (id: string) => void;
  correction: string;
  setCorrection: (s: string) => void;
  busy: boolean;
  submit: (kind: Action, id: string) => Promise<void>;
}) {
  return confirm === entry.id ? (
    <>
      <AccountField
        label="Lý do"
        value={correction}
        onChangeText={setCorrection}
      />
      <PreviewButton
        label={"Xác nhận · " + labels[kind]}
        disabled={busy || !correction.trim()}
        onPress={() => void submit(kind, entry.id)}
      />
      <PreviewButton label="Hủy" secondary onPress={() => setConfirm("")} />
    </>
  ) : (
    <PreviewButton
      label={labels[kind]}
      secondary
      onPress={() => {
        setCorrection("");
        setConfirm(entry.id);
      }}
    />
  );
}
