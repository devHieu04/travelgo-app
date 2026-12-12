/** Bản web: localStorage (trình duyệt không có Keychain). */
const keys = { session: "travelgo.session", invite: "travelgo.pendingInvite" } as const;

export async function readStored(key: "session" | "invite"): Promise<string | null> {
  try {
    return globalThis.localStorage?.getItem(keys[key]) ?? null;
  } catch {
    return null;
  }
}

export async function writeStored(key: "session" | "invite", value: string | null): Promise<void> {
  try {
    if (value === null) globalThis.localStorage?.removeItem(keys[key]);
    else globalThis.localStorage?.setItem(keys[key], value);
  } catch {
    // Chế độ riêng tư có thể chặn lưu trữ.
  }
}
