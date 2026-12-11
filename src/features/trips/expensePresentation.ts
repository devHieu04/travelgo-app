export const expenseCategories: Record<string, { label: string; color: string }> = {
  food: { label: "Ăn uống", color: "#00685f" },
  lodging: { label: "Lưu trú", color: "#4559a0" },
  transport: { label: "Di chuyển", color: "#a05c12" },
  activity: { label: "Hoạt động", color: "#7752a7" },
  shopping: { label: "Mua sắm", color: "#a94c71" },
  other: { label: "Khác", color: "#52646b" },
};

const vietnamDate = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Ho_Chi_Minh", day: "2-digit", month: "2-digit", year: "numeric",
});

export function formatExpenseDate(value: string) {
  return vietnamDate.format(new Date(value));
}

export function parseExpenseDate(text: string): string | undefined {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text.trim());
  if (!match || match[3] === "0000") return undefined;
  const [, day, month, year] = match;
  const date = new Date(`${year}-${month}-${day}T12:00:00+07:00`);
  if (!Number.isFinite(date.getTime()) || vietnamDate.format(date) !== `${day}/${month}/${year}`) return undefined;
  return date.toISOString();
}
