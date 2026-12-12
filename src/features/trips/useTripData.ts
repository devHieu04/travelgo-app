import { useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";

import { useSession } from "@/features/account/SessionProvider";
import type { Budget, Expense, ItineraryItem, PackingItem, TripDetail } from "./tripTypes";

export const demoTrip: TripDetail = {
  id: "demo", title: "Khám phá Đà Nẵng", startDate: "2025-06-15", daysCount: 3, destinationId: "da-nang",
  budgetPerPerson: 2500000, status: "planning", membershipRole: "owner",
  members: [{ id: "demo-an", displayName: "Nguyễn An", role: "owner", joined: true }, { id: "demo-bao", displayName: "Lê Bảo", role: "member", joined: true }],
};
const demoItinerary: ItineraryItem[] = [
  { id: "demo-item-1", dayIndex: 1, position: 1, placeId: "sample:my-khe", title: "Check-in & Tắm biển Bãi Mỹ Khê", startTime: "15:30", durationMinutes: 120, estCostPerPerson: 450000, note: "Nhớ mang kính râm và kem chống nắng." },
  { id: "demo-item-2", dayIndex: 1, position: 2, placeId: "sample:cau-rong", title: "Thưởng thức hải sản Năm Đảnh", startTime: "18:30", durationMinutes: 120, estCostPerPerson: 350000, note: "Đặt bàn sớm để tránh hết chỗ." },
];
const demoBudget: Budget = { budgetPerPerson: 2500000, estimatedPerPerson: 1800000, spentTotal: 600000, balances: [
  { memberId: "demo-an", displayName: "Nguyễn An", balance: 300000, settledPaid: 0, settledReceived: 0 },
  { memberId: "demo-bao", displayName: "Lê Bảo", balance: -300000, settledPaid: 0, settledReceived: 0 },
] };
const demoExpenses: Expense[] = [{ id: "demo-expense-1", title: "Hải sản bữa tối ngày 1", amount: 600000, paidByMemberId: "demo-an", splitMethod: "equal", category: "food", spentAt: "2025-06-15T19:30:00.000Z", note: null, shares: [{ memberId: "demo-an", amount: 300000 }, { memberId: "demo-bao", amount: 300000 }] }];
const demoPacking: PackingItem[] = [
  { id: "demo-pack-1", title: "Kem chống nắng SPF 50+", assigneeMemberId: "demo-an", isPacked: true, position: 1 },
  { id: "demo-pack-2", title: "Máy ảnh & Sạc dự phòng", assigneeMemberId: "demo-bao", isPacked: false, position: 2 },
  { id: "demo-pack-3", title: "Quần áo đi biển & Kính mát", assigneeMemberId: "demo-bao", isPacked: false, position: 3 },
];

function demoValue<T>(path: string): T | undefined {
  if (path === "") return demoTrip as T;
  if (path === "/itinerary") return demoItinerary as T;
  if (path === "/budget") return demoBudget as T;
  if (path === "/expenses") return demoExpenses as T;
  if (path === "/packing-items") return demoPacking as T;
  return undefined;
}

export function useTripData<T>(tripId?: string, path = "") {
  const { authenticated, tripRequest } = useSession();
  const [snapshot, setSnapshot] = useState<{ source: typeof tripRequest; key: string; data?: T; error?: string }>();
  const version = useRef(0);
  const key = tripId ? `/trips/${encodeURIComponent(tripId)}${path}` : "";
  const demo = tripId === "demo" ? demoValue<T>(path) : undefined;

  const reload = useCallback(async () => {
    // Chuyến mẫu chỉ có dữ liệu trên máy; không gọi API kể cả khi đã đăng nhập.
    if (!authenticated || !key || tripId === "demo") return;
    const current = ++version.current;
    try {
      const data = await tripRequest<T>(key);
      if (version.current === current) setSnapshot({ source: tripRequest, key, data });
    } catch (failure) {
      if (version.current === current) setSnapshot((seen) => ({
        source: tripRequest,
        key,
        data: seen?.source === tripRequest && seen.key === key ? seen.data : undefined,
        error: failure instanceof Error ? failure.message : "Chưa đọc được dữ liệu chuyến đi.",
      }));
    }
  }, [authenticated, key, tripId, tripRequest]);

  useFocusEffect(useCallback(() => {
    void reload();
    return () => { version.current++; };
  }, [reload]));

  const visible = authenticated && snapshot?.source === tripRequest && snapshot.key === key ? snapshot : undefined;
  if (demo !== undefined) return { data: demo, reload: async () => undefined, loading: false, error: undefined };
  return { ...visible, reload, loading: Boolean(authenticated && key && !visible) };
}
