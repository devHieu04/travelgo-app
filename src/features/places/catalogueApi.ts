import type { Place } from "@/features/favorites/types";

export type Destination = { id: string; name: string };
export type OpeningHour = { weekday: number; opensAt: string; closesAt: string };
type CatalogueRecord = {
  id: string; name: string; destinationName: string; kind: string; address: string | null;
  latitude: number | null; longitude: number | null; priceMin: number | null; priceMax: number | null;
  typicalDurationMinutes: number | null; imageUrl: string | null; openingHours: OpeningHour[];
  dataVerifiedAt?:string|null;
  sourceUrl?: string | null;
};
export type CataloguePlace = Place & CatalogueRecord;
export type PlaceFilters = { q: string; destinationId: string; kind: string; offset: number };

export const placeCategories: Record<string, string> = {
  attraction: "Tham quan", restaurant: "Ăn uống", cafe: "Cà phê", lodging: "Lưu trú", other: "Khác",
};

const endpoint = process.env.EXPO_PUBLIC_API_URL;
const uuid = /^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i;
const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function openingStatus(hours: OpeningHour[], date = new Date()): boolean | null {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Ho_Chi_Minh", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(date);
  const day = weekdays.indexOf(parts.find(({ type }) => type === "weekday")?.value ?? "") + 1;
  const previous = day === 1 ? 7 : day - 1;
  const now = `${parts.find(({ type }) => type === "hour")?.value}:${parts.find(({ type }) => type === "minute")?.value}`;
  const todaysHours = hours.filter((hour) => hour.weekday === day);
  if (hours.some((hour) => hour.weekday === previous && hour.closesAt <= hour.opensAt && now < hour.closesAt.slice(0, 5))) return true;
  if (!todaysHours.length) return null;
  return todaysHours.some(({ opensAt, closesAt }) => now >= opensAt.slice(0, 5) && (closesAt <= opensAt || now < closesAt.slice(0, 5)));
}

function viewPlace(place: CatalogueRecord): CataloguePlace {
  const open = openingStatus(place.openingHours);
  return { ...place, destination: place.destinationName, category: placeCategories[place.kind] ?? "Khác", hours: open === null ? "Chưa rõ" : open ? "Đang mở" : "Đang đóng" };
}

async function getCatalogue(path: string, allowMissing = false): Promise<unknown> {
  if (!endpoint) throw new Error("Danh mục địa điểm hiện chưa khả dụng.");
  const request = new AbortController();
  const timer = setTimeout(() => request.abort(), 8_000);
  try {
    const response = await fetch(`${endpoint.replace(/\/$/, "")}${path}`, { signal: request.signal, credentials: "omit" });
    if (allowMissing && response.status === 404) return null;
    if (!response.ok) throw new Error();
    return await response.json();
  } catch {
    throw new Error("Không đọc được danh mục địa điểm. Vui lòng thử lại.");
  } finally {
    clearTimeout(timer);
  }
}

export async function listDestinations(): Promise<Destination[]> {
  return await getCatalogue("/destinations") as Destination[];
}

export async function listPlaces(filters: PlaceFilters): Promise<{ items: CataloguePlace[]; total: number }> {
  const params = new URLSearchParams({ offset: String(filters.offset) });
  if (filters.q.trim()) params.set("q", filters.q.trim());
  if (filters.destinationId) params.set("destinationId", filters.destinationId);
  if (filters.kind) params.set("kind", filters.kind);
  const result = await getCatalogue(`/places?${params.toString()}`) as { items: CatalogueRecord[]; total: number };
  return { items: result.items.map(viewPlace), total: result.total };
}

export async function getPlace(id: string): Promise<CataloguePlace | null> {
  if (!uuid.test(id)) return null;
  const result = await getCatalogue(`/places/${id}`, true) as CatalogueRecord | null;
  return result ? viewPlace(result) : null;
}
