import { createContext, useCallback, useContext, useEffect, useRef, useState, type PropsWithChildren } from "react";

import { logIntoTestBackend, logOutFromTestBackend, requestTestProfile, requestTestTrip, TestAuthError, type TestCredentials, type TestProfile, type TestSession } from "./testAuthApi";

type TestSessionState = {
  authenticated: boolean;
  signIn: (credentials: TestCredentials) => Promise<void>;
  signOut: () => Promise<void>;
  profile: (displayName?: string) => Promise<TestProfile>;
  tripRequest: <T>(path: string, method?: string, payload?: unknown) => Promise<T>;
  pendingInvite: string | null;
  setPendingInvite: (token: string | null) => void;
};

const TestSessionContext = createContext<TestSessionState | undefined>(undefined);

export function TestSessionProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<TestSession | null>(null);
  const [pendingInvite, setPendingInvite] = useState<string | null>(null);
  const inFlight = useRef(false);

  useEffect(() => {
    if (!session) return;
    const timer = setTimeout(() => setSession(null), Math.max(0, Date.parse(session.expiresAt) - Date.now()));
    return () => clearTimeout(timer);
  }, [session]);

  async function signIn(credentials: TestCredentials) {
    if (inFlight.current) return;
    inFlight.current = true;
    try {
      setSession(await logIntoTestBackend(credentials));
    } finally {
      inFlight.current = false;
    }
  }

  async function signOut() {
    if (!session || inFlight.current) return;
    inFlight.current = true;
    try {
      await logOutFromTestBackend(session);
      setSession(null);
    } finally {
      inFlight.current = false;
    }
  }

  const profile = useCallback(async (displayName?: string) => {
    if (!session) throw new TestAuthError("Phiên kiểm thử đã hết hiệu lực.", 401);
    try {
      return await requestTestProfile(session, displayName);
    } catch (error) {
      if (error instanceof TestAuthError && error.status === 401) {
        setSession((current) => current === session ? null : current);
      }
      throw error;
    }
  }, [session]);

  const tripRequest = useCallback(async <T,>(path: string, method?: string, payload?: unknown) => {
    if (!session) throw new TestAuthError("Phiên kiểm thử đã hết hiệu lực.", 401);
    try {
      return await requestTestTrip<T>(session, path, method, payload);
    } catch (error) {
      if (error instanceof TestAuthError && error.status === 401) {
        setSession((current) => current === session ? null : current);
      }
      throw error;
    }
  }, [session]);

  return <TestSessionContext.Provider value={{ authenticated: session !== null, signIn, signOut, profile, tripRequest, pendingInvite, setPendingInvite }}>{children}</TestSessionContext.Provider>;
}

export function useTestSession() {
  const value = useContext(TestSessionContext);
  if (!value) throw new Error("TestSessionProvider is required");
  return value;
}
