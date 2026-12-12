/**
 * Chuỗi VietQR (chuẩn EMVCo của NAPAS) để chuyển khoản tới một tài khoản.
 * App ngân hàng nào quét cũng điền sẵn người nhận, số tiền và nội dung.
 * TravelGo không chuyển tiền và không biết giao dịch có thành công không;
 * người dùng tự xác nhận "đã chuyển".
 */

/** Ngân hàng phổ biến và mã BIN theo NAPAS. */
export const BANKS: { bin: string; shortName: string }[] = [
  { bin: "970436", shortName: "Vietcombank" },
  { bin: "970415", shortName: "VietinBank" },
  { bin: "970418", shortName: "BIDV" },
  { bin: "970405", shortName: "Agribank" },
  { bin: "970407", shortName: "Techcombank" },
  { bin: "970422", shortName: "MB Bank" },
  { bin: "970416", shortName: "ACB" },
  { bin: "970432", shortName: "VPBank" },
  { bin: "970423", shortName: "TPBank" },
  { bin: "970403", shortName: "Sacombank" },
  { bin: "970441", shortName: "VIB" },
  { bin: "970443", shortName: "SHB" },
  { bin: "970437", shortName: "HDBank" },
  { bin: "970448", shortName: "OCB" },
  { bin: "970426", shortName: "MSB" },
  { bin: "970440", shortName: "SeABank" },
  { bin: "970431", shortName: "Eximbank" },
  { bin: "970449", shortName: "LPBank" },
  { bin: "970428", shortName: "Nam A Bank" },
  { bin: "970409", shortName: "Bac A Bank" },
];

export function bankName(bin: string): string {
  return BANKS.find((bank) => bank.bin === bin)?.shortName ?? `Ngân hàng ${bin}`;
}

function field(id: string, value: string): string {
  return `${id}${value.length.toString().padStart(2, "0")}${value}`;
}

/** CRC-16/CCITT-FALSE (poly 0x1021, init 0xFFFF), như EMVCo yêu cầu. */
export function crc16(input: string): string {
  let crc = 0xffff;
  for (let i = 0; i < input.length; i++) {
    crc ^= input.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit++) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

/** Nội dung chuyển khoản: chữ không dấu, tối đa 25 ký tự. */
export function transferNote(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .replace(/[^A-Za-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 25)
    .trim();
}

export function buildVietQr({ bin, accountNumber, amount, note }: { bin: string; accountNumber: string; amount: number; note: string }): string {
  const beneficiary = field("00", bin) + field("01", accountNumber);
  const merchant = field("00", "A000000727") + field("01", beneficiary) + field("02", "QRIBFTTA");
  const content = transferNote(note);
  const payload =
    field("00", "01") +
    field("01", "12") +
    field("38", merchant) +
    field("53", "704") +
    field("54", String(Math.round(amount))) +
    field("58", "VN") +
    (content ? field("62", field("08", content)) : "") +
    "6304";
  return payload + crc16(payload);
}
