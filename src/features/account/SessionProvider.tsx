import {clearOffline} from "@/features/trips/offline";
import {newId} from "@/lib/id";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type PropsWithChildren } from "react";

import { ApiError, apiRequest } from "@/lib/api";

import { readStored, writeStored } from "./sessionStore";

export type Session = { cacheId?: string; accessToken: string; expiresAt: string };
export type BankAccount = { bin: string; accountNumber: string; accountName: string };
export type Profile = { id: string; displayName: string; phone: string | null; avatarUrl: string | null; bank: BankAccount | null };
export type OtpRequest = { channel?: "dev" | "zalo"; phone: string; expiresAt: string; resendAfterSeconds: number };
export type OtpResult = { isNewUser: boolean; user: Pick<Profile, "id" | "displayName" | "phone" | "avatarUrl"> };
export type ProfilePatch = { avatarUrl?: string | null; displayName?: string; bank?: BankAccount | null };

type SessionState = {
  cacheId?:string;
  /** Đã đọc xong phiên lưu trên máy. */
  ready: boolean;
  authenticated: boolean;
  requestOtp: (phone: string) => Promise<OtpRequest>;
  verifyOtp: (phone: string, code: string, displayName?: string, consent?: boolean) => Promise<OtpResult>;
  signOut: () => Promise<void>;
  /** GET /me, hoặc PATCH /me khi truyền tên (giữ tương thích với màn cũ) hay patch. */
  profile: (update?: string | ProfilePatch) => Promise<Profile>;
  /** Gọi API riêng tư bằng phiên hiện tại; 401 thì xoá phiên. */
  tripRequest: <T>(path: string, method?: string, payload?: unknown) => Promise<T>;
  pendingInvite: string | null;
  setPendingInvite: (token: string | null) => void;
};

const SessionContext = createContext<SessionState | undefined>(undefined);

function parseSession(raw: string | null): Session | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<Session>;
    if (typeof value.accessToken === "string" && typeof value.expiresAt === "string" && Date.parse(value.expiresAt) > Date.now()) {
      return { cacheId:value.cacheId??newId(),accessToken: value.accessToken, expiresAt: value.expiresAt };
    }
  } catch {
    // Dữ liệu hỏng: coi như chưa đăng nhập.
  }
  return null;
}

export function SessionProvider({ children }: PropsWithChildren) {
  const [session, setSessionState] = useState<Session | null>(null);
  const [pendingInvite, setInviteState] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    void Promise.all([readStored("session"), readStored("invite")]).then(([storedSession, storedInvite]) => {
      if (!active) return;
      const parsed=parseSession(storedSession);
      if(!parsed)clearOffline();
      else if(!storedSession?.includes('"cacheId"'))void writeStored("session",JSON.stringify(parsed));
      setSessionState(parsed);
      setInviteState(storedInvite);
      setReady(true);
    });
    return () => { active = false; };
  }, []);

  const setSession = useCallback((next: Session | null) => {
    clearOffline();
    setSessionState(next);
    void writeStored("session", next ? JSON.stringify(next) : null);
  }, []);

  const setPendingInvite = useCallback((token: string | null) => {
    setInviteState(token);
    void writeStored("invite", token);
  }, []);

  // Hết hạn khi app đang mở thì đăng xuất. setTimeout chỉ chờ được tối đa
  // 2^31−1 ms (~24,8 ngày); quá mức đó nó chạy ngay, nên hẹn kiểm tra lại sau.
  const [recheck, setRecheck] = useState(0);
  useEffect(() => {
    if (!session) return;
    const remaining = Date.parse(session.expiresAt) - Date.now();
    const maxDelay = 2_147_483_647;
    const timer = setTimeout(
      () => (remaining > maxDelay ? setRecheck((n) => n + 1) : setSession(null)),
      Math.max(0, Math.min(remaining, maxDelay)),
    );
    return () => clearTimeout(timer);
  }, [session, setSession, recheck]);

  const requestOtp = useCallback((phone: string) => apiRequest<OtpRequest>("/auth/otp", { method: "POST", body: { phone } }), []);

  const verifyOtp = useCallback(async (phone: string, code: string, displayName?: string, consent?: boolean) => {
    const result = await apiRequest<OtpResult & Session>("/auth/otp/verify", {
      method: "POST",
      body: { phone, code, ...(consent ? { consentVersion: "v1" } : {}), ...(displayName === undefined ? {} : { displayName }) },
    });
    setSession({ cacheId:newId(), accessToken: result.accessToken, expiresAt: result.expiresAt });
    return { isNewUser: result.isNewUser, user: result.user };
  }, [setSession]);

  const tripRequest = useCallback(async <T,>(path: string, method = "GET", payload?: unknown) => {
    if (!session) throw new ApiError("Vui lòng đăng nhập để tiếp tục.", 401);
    try {
      return await apiRequest<T>(path, { method, token: session.accessToken, body: payload });
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) setSession(null);
      throw error;
    }
  }, [session, setSession]);

  const profile = useCallback((update?: string | ProfilePatch) => {
    if (update === undefined) return tripRequest<Profile>("/me");
    const patch = typeof update === "string" ? { displayName: update } : update;
    return tripRequest<Profile>("/me", "PATCH", patch);
  }, [tripRequest]);

  const signOut = useCallback(async () => {
    if (!session) return;
    try {
      await apiRequest("/auth/logout", { method: "POST", token: session.accessToken });
    } catch (error) {
      // Phiên đã hết hạn ở server thì vẫn đăng xuất trên máy.
      if (!(error instanceof ApiError && error.status === 401)) throw error;
    } finally {
      setSession(null);
    }
  }, [session, setSession]);

  const value = useMemo<SessionState>(() => ({
    ready,
    authenticated: session !== null,cacheId:session?.cacheId,
    requestOtp,
    verifyOtp,
    signOut,
    profile,
    tripRequest,
    pendingInvite,
    setPendingInvite,
  }), [ready, session, requestOtp, verifyOtp, signOut, profile, tripRequest, pendingInvite, setPendingInvite]);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const value = useContext(SessionContext);
  if (!value) throw new Error("SessionProvider is required");
  return value;
}
