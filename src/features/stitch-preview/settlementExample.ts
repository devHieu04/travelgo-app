const numberFormat = new Intl.NumberFormat("vi-VN");

export function exampleAmount(amount: number): string {
  return `${numberFormat.format(amount)} đ`;
}

export const settlementExample = {
  trip: "Khám phá Đà Nẵng (3N2Đ)",
  sender: "Thành viên mẫu",
  recipient: "Trưởng nhóm mẫu",
  reference: "DEMO-TRAVELGO",
  lines: [
    { name: "Vé tham quan mẫu", detail: "Ngày 2 · Một vé cá nhân", amount: 700_000 },
    { name: "Bữa tối mẫu", detail: "Ngày 1 · Chia theo nhóm", amount: 300_000 },
  ],
};

export const exampleTotal = settlementExample.lines.reduce((total, line) => total + line.amount, 0);
