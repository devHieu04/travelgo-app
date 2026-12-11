export type TripSummary = {
  id: string;
  title: string;
  startDate: string | null;
  daysCount: number;
  destinationId: string | null;
  budgetPerPerson: number | null;
  status: "planning" | "finalized" | "cancelled";
  membershipRole: "owner" | "member";
};

export type TripMember = { id: string; displayName: string; role: "owner" | "member"; joined: boolean };
export type TripDetail = TripSummary & { currentMemberId?: string; members: TripMember[] };
export type TripInvite = { id: string; token: string; expiresAt: string };

export type ItineraryItem = {
  id: string; dayIndex: number; position: number; placeId: string | null;
  title: string; startTime: string | null; durationMinutes: number | null; estCostPerPerson: number | null; note: string | null;
};

export type PackingItem = { id: string; title: string; assigneeMemberId: string | null; isPacked: boolean; position: number };

export type ExpenseShare = { memberId: string; amount: number };
export type Expense = {
  id: string; title: string; amount: number; paidByMemberId: string;
  splitMethod: "equal" | "exact"; category: string; spentAt: string; note: string | null; shares: ExpenseShare[];
};

export type Budget = {
  budgetPerPerson: number | null; estimatedPerPerson: number | null; spentTotal: number;
  balances: { memberId: string; displayName: string; balance: number; settledPaid: number; settledReceived: number }[];
};

const numberFormat = new Intl.NumberFormat("vi-VN");

export function formatVnd(amount: number): string {
  return `${numberFormat.format(amount)} đ`;
}
