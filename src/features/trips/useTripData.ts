import { useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";

import { useTestSession } from "@/features/account/TestSessionProvider";

export function useTripData<T>(tripId?: string, path = "") {
  const { authenticated, tripRequest } = useTestSession();
  const [snapshot, setSnapshot] = useState<{ source: typeof tripRequest; key: string; data?: T; error?: string }>();
  const version = useRef(0);
  const key = tripId ? `/trips/${encodeURIComponent(tripId)}${path}` : "";

  const reload = useCallback(async () => {
    if (!authenticated || !key) return;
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
  }, [authenticated, key, tripRequest]);

  useFocusEffect(useCallback(() => {
    void reload();
    return () => { version.current++; };
  }, [reload]));

  const visible = authenticated && snapshot?.source === tripRequest && snapshot.key === key ? snapshot : undefined;
  return { ...visible, reload, loading: Boolean(authenticated && key && !visible) };
}
