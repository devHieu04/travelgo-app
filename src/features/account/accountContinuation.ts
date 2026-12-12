import type { Href } from "expo-router";

const tripScreens = {
  trip: "/trip",
  budget: "/trip/budget",
  expense: "/trip/expense",
  estimate: "/trip/estimate",
  packing: "/trip/packing",
  packingNew: "/trip/packing/new",
} as const;

export type TripScreenKey = keyof typeof tripScreens;
type ContinuationParams = { next?: string; tripId?: string; placeId?: string; fromPlace?: string; itemId?: string; expenseId?: string; from?: string; estimateFrom?: string };

export function accountContinuation(params: ContinuationParams) {
  const next = params.next;
  const tripId = uuid(params.tripId);
  const placeId = uuid(params.placeId);
  const fromPlace = params.fromPlace === "catalogue" || params.fromPlace === "detail" ? params.fromPlace : undefined;
  const itemId = uuid(params.itemId);
  const expenseId = uuid(params.expenseId);
  const safeParams: ContinuationParams = {};
  let destination: Href | undefined;

  if (next === "profileEdit") {
    safeParams.next = next;
    destination = "/account/edit";
  } else if (next && Object.hasOwn(tripScreens, next) && (tripId || next === "trip")) {
    if (tripId) safeParams.tripId = tripId;
    if (next === "trip" && placeId) {
      safeParams.placeId = placeId;
      if (fromPlace) safeParams.fromPlace = fromPlace;
    }
    if ((next === "packingNew" || next === "estimate") && itemId) safeParams.itemId = itemId;
    if (next === "estimate" && params.from === "budget") safeParams.from = "budget";
    if (next === "expense" && expenseId) safeParams.expenseId = expenseId;
    if (next === "expense" && params.from === "estimate") {
      safeParams.from = "estimate";
      if (itemId) safeParams.itemId = itemId;
      if (params.estimateFrom === "budget") safeParams.estimateFrom = "budget";
    }
    destination = { pathname: tripScreens[next as TripScreenKey], params: { ...safeParams } };
    return { params: { next, ...safeParams }, destination };
  } else if (placeId) {
    safeParams.placeId = placeId;
    if (fromPlace) safeParams.fromPlace = fromPlace;
    destination = { pathname: "/trip", params: { ...safeParams } };
  }

  return { params: safeParams, destination };
}

function uuid(value: string | undefined) {
  return typeof value === "string" && /^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i.test(value) ? value : undefined;
}
