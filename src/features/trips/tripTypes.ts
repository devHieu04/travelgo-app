export type TripSummary = {
  id: string;
  title: string;
  startDate: string | null;
  daysCount: number;
  destinationId: string | null;
  destinationName?: string | null;
  budgetPerPerson: number | null;
  status: "planning" | "finalized" | "cancelled";
  finalizedAt?: string | null;
  membershipRole: "owner" | "editor" | "member";
};

export type TripMember = { id: string; displayName: string; role: "owner" | "editor" | "member"; joined: boolean };
export type TripDetail = TripSummary & { currentMemberId?: string; members: TripMember[] };
export type TripInvite = { id: string; token: string; expiresAt: string };
export type ActiveInvite = { id: string; targetMemberId: string | null; targetDisplayName: string | null; expiresAt: string; createdAt: string };
export type InvitePreview = {
  tripId: string; title: string; destinationName: string | null; startDate: string | null; daysCount: number;
  ownerName: string | null; memberCount: number; memberNames: string[];
  target: { memberId: string; displayName: string } | null; expiresAt: string;
};

export type ItineraryItem = {
  address?:string|null;latitude?:number|null;longitude?:number|null;
  id: string; dayIndex: number; position: number; placeId: string | null;
  title: string; startTime: string | null; durationMinutes: number | null; estCostPerPerson: number | null; note: string | null;
};

export type PackingItem = { id: string; title: string; assigneeMemberId: string | null; isPacked: boolean; position: number };

export type ExpenseShare = { memberId: string; amount: number };
export type Expense = {
  id: string; title: string; amount: number; paidByMemberId: string;
  createdByMemberId?: string | null; itineraryItemId?: string | null;
  splitMethod: "equal" | "exact"; category: string; spentAt: string; note: string | null; shares: ExpenseShare[];
};

export type Settlement = { sepaySandbox?: boolean; id: string; fromMemberId: string; toMemberId: string; amount: number; note: string | null; settledAt: string; createdByMemberId: string | null };
export type Transfer = { fromMemberId: string; toMemberId: string; amount: number };

export type Budget = {
  sepaySandbox?: boolean;
  budgetPerPerson: number | null; estimatedPerPerson: number | null; spentTotal: number;
  balances: { memberId: string; displayName: string; removed?: boolean; paid?: number; owed?: number; balance: number; settledPaid: number; settledReceived: number }[];
  suggestedTransfers?: Transfer[];
  actualByItem?: Record<string, number>;
};

const numberFormat = new Intl.NumberFormat("vi-VN");

export function formatVnd(amount: number): string {
  return `${numberFormat.format(amount)} đ`;
}
