import { read, remove, write } from "./offlineStore";
import type { TripDetail, ItineraryItem } from "./tripTypes";
type Snapshot = {
  id: string;
  title: string;
  timestamp: number;
  date: string | null;
  items: Pick<ItineraryItem, "dayIndex" | "title" | "startTime" | "address">[];
};
const key = "travelgo.readonly.v1";
const day = 86400000;
export function clearOffline() {
  try {
    remove(key);
  } catch {
    /* A new session uses a different cache ID. */
  }
}
export function loadOffline(scope: string) {
  const raw = read(key);
  if (!raw) return [];
  const data = JSON.parse(raw) as { scope: string; trips: Snapshot[] };
  if (!scope || scope !== data.scope) return [];
  const trips = data.trips.filter((t) => Date.now() - t.timestamp < day);
  if (trips.length !== data.trips.length)
    write(key, JSON.stringify({ scope, trips }));
  return trips;
}
export function removeOffline(scope: string, id: string) {
  write(
    key,
    JSON.stringify({
      scope,
      trips: loadOffline(scope).filter((t) => t.id !== id),
    }),
  );
}
export function saveOffline(
  scope: string,
  trip: TripDetail,
  items: ItineraryItem[],
) {
  if (!scope) throw Error("Phiên cần đăng nhập lại.");
  const snapshot: Snapshot = {
    id: trip.id,
    title: trip.title,
    date: trip.startDate,
    timestamp: Date.now(),
    items: items.map(({ dayIndex, title, startTime, address }) => ({
      dayIndex,
      title,
      startTime,
      address,
    })),
  };
  write(
    key,
    JSON.stringify({
      scope,
      trips: [snapshot, ...loadOffline(scope).filter((t) => t.id !== trip.id)],
    }),
  );
}
