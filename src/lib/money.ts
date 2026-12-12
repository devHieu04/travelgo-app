/** Trần số tiền giống server (1.000 tỷ đồng). */
export const MAX_MONEY = 1_000_000_000_000;

/**
 * Đọc số tiền người dùng gõ: "500.000", "500,000", "500000", "500k",
 * "1,5tr", "2 triệu". Trả null nếu không đọc được.
 */
export function parseVnd(input: string): number | null {
  const text = input.trim().toLowerCase().replace(/\s+/g, "").replace(/đ|vnd|vnđ/g, "");
  if (!text) return null;
  const unit = /(k|nghìn|ngàn)$/.test(text) ? 1_000 : /(tr|triệu|m)$/.test(text) ? 1_000_000 : 1;
  const number = text.replace(/(k|nghìn|ngàn|tr|triệu|m)$/, "");
  let value: number;
  if (unit === 1) {
    // Không có đơn vị: dấu chấm và phẩy đều là phân cách hàng nghìn.
    if (!/^\d{1,3}([.,]\d{3})*$|^\d+$/.test(number)) return null;
    value = Number(number.replace(/[.,]/g, ""));
  } else {
    // Có đơn vị: "1,5tr" / "1.5tr" là số thập phân.
    if (!/^\d+([.,]\d+)?$/.test(number)) return null;
    value = Math.round(Number(number.replace(",", ".")) * unit);
  }
  return Number.isSafeInteger(value) && value <= MAX_MONEY ? value : null;
}

const numberFormat = new Intl.NumberFormat("vi-VN");

export function formatMoneyInput(amount: number | null): string {
  return amount === null ? "" : numberFormat.format(amount);
}

/** "30/04/2027" -> "2027-04-30"; trả null nếu không phải ngày có thật. */
export function parseVnDate(input: string): string | null {
  const match = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(input.trim());
  if (!match) return null;
  const [, d, m, y] = match;
  const iso = `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
  const date = new Date(`${iso}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === iso ? iso : null;
}

export function formatVnDate(iso: string | null): string {
  return iso ? iso.split("-").reverse().join("/") : "";
}
