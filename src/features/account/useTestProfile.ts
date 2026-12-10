import { useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";

import type { TestProfile } from "./testAuthApi";
import { useTestSession } from "./TestSessionProvider";

export function useTestProfile() {
  const { authenticated, profile } = useTestSession();
  const [snapshot, setSnapshot] = useState<{ source: typeof profile; value?: TestProfile; error?: string }>();
  const requestVersion = useRef(0);

  const load = useCallback(async () => {
    if (!authenticated) return;
    const version = ++requestVersion.current;
    try {
      const next = await profile();
      if (requestVersion.current !== version) return;
      setSnapshot({ source: profile, value: next });
    } catch (failure) {
      if (requestVersion.current !== version) return;
      setSnapshot((current) => ({
        source: profile,
        value: current?.source === profile ? current.value : undefined,
        error: failure instanceof Error ? failure.message : "Chưa đọc được hồ sơ.",
      }));
    }
  }, [authenticated, profile]);

  useFocusEffect(useCallback(() => {
    void load();
    return () => { requestVersion.current++; };
  }, [load]));

  const visible = authenticated && snapshot?.source === profile ? snapshot : undefined;
  return {
    value: visible?.value,
    error: visible?.error,
    retry: () => {
      setSnapshot((current) => current?.source === profile ? { ...current, error: undefined } : undefined);
      void load();
    },
  };
}
